import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderRole: 'user' | 'model';
  text: string;
  timestamp: string;
}

interface ClientMeta {
  roomId: string | null;
  senderName: string;
  senderRole: 'user' | 'model';
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_MESSAGES_PER_ROOM = 200;

function normalizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'general';
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Server-authoritative room chat history & active socket tracking
  const roomMessages = new Map<string, ChatMessage[]>();
  const roomClients = new Map<string, Set<WebSocket>>();
  const clientMeta = new WeakMap<WebSocket, ClientMeta>();

  const getRoomClients = (roomId: string): Set<WebSocket> => {
    let set = roomClients.get(roomId);
    if (!set) {
      set = new Set<WebSocket>();
      roomClients.set(roomId, set);
    }
    return set;
  };

  const broadcastToRoom = (roomId: string, payload: unknown) => {
    const clients = roomClients.get(roomId);
    if (!clients) return;
    const raw = JSON.stringify(payload);
    for (const ws of clients) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      }
    }
  };

  const broadcastPresence = (roomId: string) => {
    const clients = roomClients.get(roomId);
    const activeCount = clients ? clients.size : 0;
    const participants: { name: string; role: 'user' | 'model' }[] = [];
    if (clients) {
      for (const ws of clients) {
        const meta = clientMeta.get(ws);
        if (meta && ws.readyState === WebSocket.OPEN) {
          participants.push({ name: meta.senderName, role: meta.senderRole });
        }
      }
    }
    broadcastToRoom(roomId, {
      type: 'room:presence',
      roomId,
      activeCount,
      participants,
    });
  };

  const leaveCurrentRoom = (ws: WebSocket) => {
    const meta = clientMeta.get(ws);
    if (meta && meta.roomId) {
      const set = roomClients.get(meta.roomId);
      if (set) {
        set.delete(ws);
        const oldRoom = meta.roomId;
        meta.roomId = null;
        broadcastPresence(oldRoom);
      }
    }
  };

  // Optional REST endpoint to inspect room history
  app.get('/api/live-chat/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    res.json({
      roomId,
      messages: roomMessages.get(roomId) || [],
      activeCount: roomClients.get(roomId)?.size || 0,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/live-chat' });

  wss.on('connection', (ws: WebSocket) => {
    clientMeta.set(ws, {
      roomId: null,
      senderName: 'Guest',
      senderRole: 'user',
    });

    ws.on('message', (rawBuf) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(rawBuf.toString());
      } catch {
        return;
      }

      const type = typeof data.type === 'string' ? data.type : '';

      if (type === 'join') {
        const nextRoomId = normalizeRoomId(data.roomId);
        const senderName =
          typeof data.senderName === 'string' && data.senderName.trim()
            ? data.senderName.trim().slice(0, 48)
            : 'Viewer';
        const senderRole: 'user' | 'model' = data.senderRole === 'model' ? 'model' : 'user';

        leaveCurrentRoom(ws);

        const meta: ClientMeta = {
          roomId: nextRoomId,
          senderName,
          senderRole,
        };
        clientMeta.set(ws, meta);
        getRoomClients(nextRoomId).add(ws);

        const history = roomMessages.get(nextRoomId) || [];
        ws.send(
          JSON.stringify({
            type: 'room:history',
            roomId: nextRoomId,
            messages: history,
          })
        );
        broadcastPresence(nextRoomId);
        return;
      }

      if (type === 'chat:send') {
        const meta = clientMeta.get(ws);
        const roomId = normalizeRoomId(data.roomId ?? meta?.roomId);
        const rawText = typeof data.text === 'string' ? data.text.trim() : '';
        if (!rawText) return;

        const text = rawText.slice(0, 500);
        const senderName =
          typeof data.senderName === 'string' && data.senderName.trim()
            ? data.senderName.trim().slice(0, 48)
            : meta?.senderName || 'Viewer';
        const senderRole: 'user' | 'model' =
          data.senderRole === 'model' || meta?.senderRole === 'model' ? 'model' : 'user';

        const msgId =
          typeof data.id === 'string' && data.id.trim()
            ? data.id.trim().slice(0, 80)
            : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        const existing = roomMessages.get(roomId) || [];
        // Idempotency guard against duplicate sends/reconnects
        if (existing.some((m) => m.id === msgId)) {
          return;
        }

        const chatMsg: ChatMessage = {
          id: msgId,
          roomId,
          senderName,
          senderRole,
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        const nextList = [...existing, chatMsg].slice(-MAX_MESSAGES_PER_ROOM);
        roomMessages.set(roomId, nextList);

        broadcastToRoom(roomId, {
          type: 'chat:message',
          roomId,
          message: chatMsg,
        });
      }
    });

    ws.on('close', () => {
      leaveCurrentRoom(ws);
    });

    ws.on('error', () => {
      leaveCurrentRoom(ws);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true' ? { server } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CHIKAS.PH Server + Live Chat WebSocket listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
