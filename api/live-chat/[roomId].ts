interface ReqLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderRole: 'user' | 'model';
  text: string;
  timestamp: string;
}

const roomMessages = new Map<string, ChatMessage[]>();

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

function normalizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'general';
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

export default function handler(req: ReqLike, res: ResLike) {
  const roomId = normalizeRoomId(firstParam(req.query?.roomId));

  if (req.method === 'GET') {
    return res.status(200).json({
      roomId,
      messages: roomMessages.get(roomId) || [],
      activeCount: 1,
    });
  }

  if (req.method === 'POST') {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const msg: ChatMessage = {
      id:
        typeof body.id === 'string' && body.id.trim()
          ? body.id.trim().slice(0, 80)
          : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      roomId,
      senderName:
        typeof body.senderName === 'string' && body.senderName.trim()
          ? body.senderName.trim().slice(0, 48)
          : 'Viewer',
      senderRole: body.senderRole === 'model' ? 'model' : 'user',
      text: rawText.slice(0, 500),
      timestamp:
        typeof body.timestamp === 'string' && body.timestamp.trim()
          ? body.timestamp.trim().slice(0, 20)
          : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const existing = roomMessages.get(roomId) || [];
    if (!existing.some((m) => m.id === msg.id)) {
      roomMessages.set(roomId, [...existing, msg].slice(-200));
    }

    return res.status(200).json({ ok: true, message: msg });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
