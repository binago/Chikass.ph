import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, ShieldCheck, User, Users, Pencil } from 'lucide-react';

export interface LiveChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderRole: 'user' | 'model' | 'admin';
  text: string;
  timestamp: string;
}

interface LiveStreamChatProps {
  roomName: string;
  currentUserName: string;
  currentUserRole: 'user' | 'model' | 'admin';
  isAuthenticated: boolean;
  onRequestAuth?: () => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  variant?: 'default' | 'tiktok-overlay';
  latestGiftEvent?: { id: string; text: string; senderName: string } | null;
  actionBarExtra?: React.ReactNode;
  onMessagesCountChange?: (count: number) => void;
}

function normalizeRoomId(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

function loadCachedRoomMessages(roomId: string): LiveChatMessage[] {
  try {
    const raw = localStorage.getItem(`chikas_room_chat_${roomId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCachedRoomMessages(roomId: string, list: LiveChatMessage[]) {
  try {
    localStorage.setItem(`chikas_room_chat_${roomId}`, JSON.stringify(list.slice(-100)));
  } catch {}
}

function mergeRoomMessages(primary: LiveChatMessage[], secondary: LiveChatMessage[]): LiveChatMessage[] {
  const map = new Map<string, LiveChatMessage>();
  for (const m of primary) {
    if (m && m.id) map.set(m.id, m);
  }
  for (const m of secondary) {
    if (m && m.id && !map.has(m.id)) {
      map.set(m.id, m);
    }
  }
  return Array.from(map.values()).slice(-120);
}

export const LiveStreamChat: React.FC<LiveStreamChatProps> = ({
  roomName,
  currentUserName,
  currentUserRole,
  isAuthenticated,
  onRequestAuth,
  title,
  subtitle,
  compact = false,
  variant = 'default',
  latestGiftEvent = null,
  actionBarExtra,
  onMessagesCountChange,
}) => {
  const roomId = normalizeRoomId(roomName);
  const [messages, setMessages] = useState<LiveChatMessage[]>(() => loadCachedRoomMessages(roomId));
  const [draft, setDraft] = useState('');
  const [guestName, setGuestName] = useState(() => {
    try {
      const saved = localStorage.getItem('chikas_guest_chat_name');
      if (saved && saved.trim()) return saved;
      const generated = `Viewer_${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem('chikas_guest_chat_name', generated);
      return generated;
    } catch {
      return 'Viewer';
    }
  });
  const [isEditingGuestName, setIsEditingGuestName] = useState(false);
  const [activeCount, setActiveCount] = useState(0);
  const [connectionState, setConnectionState] = useState<'connecting' | 'connected' | 'reconnecting'>('connecting');

  const wsRef = useRef<WebSocket | null>(null);
  const pendingQueueRef = useRef<LiveChatMessage[]>([]);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const unmountedRef = useRef(false);
  const lastBroadcastGiftIdRef = useRef<string | null>(null);

  const effectiveName = isAuthenticated && currentUserName.trim()
    ? currentUserName.trim()
    : currentUserRole === 'admin'
    ? 'Admin Edwin'
    : guestName.trim() || 'Audience Viewer';

  useEffect(() => {
    saveCachedRoomMessages(roomId, messages);
    onMessagesCountChange?.(messages.length);
  }, [messages, roomId, onMessagesCountChange]);

  useEffect(() => {
    unmountedRef.current = false;
    setMessages(loadCachedRoomMessages(roomId));
    setConnectionState('connecting');

    let retryAttempt = 0;
    let httpPollTimer: number | null = null;
    let usingHttpFallback = false;

    const fetchHttpHistory = async () => {
      if (unmountedRef.current) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(`/api/live-chat/${encodeURIComponent(roomId)}`, {
          signal: controller.signal,
        });
        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && ctype.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data.messages)) {
            setMessages((prev) => mergeRoomMessages(data.messages as LiveChatMessage[], prev));
          }
          if (typeof data.activeCount === 'number') {
            setActiveCount(data.activeCount);
          }
          setConnectionState('connected');
        }
      } catch {} finally {
        window.clearTimeout(timeoutId);
      }
    };

    const startHttpFallback = () => {
      if (usingHttpFallback || unmountedRef.current) return;
      usingHttpFallback = true;
      setConnectionState('connected');
      void fetchHttpHistory();
      if (pendingQueueRef.current.length > 0) {
        const queued = [...pendingQueueRef.current];
        pendingQueueRef.current = [];
        queued.forEach((msg) => {
          fetch(`/api/live-chat/${encodeURIComponent(roomId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(msg),
          }).catch(() => {});
        });
      }
      if (httpPollTimer === null) {
        httpPollTimer = window.setInterval(() => {
          void fetchHttpHistory();
        }, 4000);
      }
    };

    // Always load room history immediately on mount so audience, user & admin messages appear right away
    void fetchHttpHistory();
    httpPollTimer = window.setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        void fetchHttpHistory();
      }
    }, 4000);

    const connect = () => {
      if (unmountedRef.current || usingHttpFallback) return;
      let ws: WebSocket;
      try {
        const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${proto}//${window.location.host}/ws/live-chat`;
        ws = new WebSocket(wsUrl);
      } catch {
        startHttpFallback();
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmountedRef.current) {
          try { ws.close(); } catch {}
          return;
        }
        retryAttempt = 0;
        setConnectionState('connected');
        try {
          ws.send(
            JSON.stringify({
              type: 'join',
              roomId,
              senderName: effectiveName,
              senderRole: currentUserRole,
            })
          );

          if (pendingQueueRef.current.length > 0) {
            const queued = [...pendingQueueRef.current];
            pendingQueueRef.current = [];
            queued.forEach((msg) => {
              ws.send(
                JSON.stringify({
                  type: 'chat:send',
                  ...msg,
                })
              );
            });
          }
        } catch {}
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.roomId && data.roomId !== roomId) return;

          if (data.type === 'room:history' && Array.isArray(data.messages)) {
            setMessages((prev) => mergeRoomMessages(data.messages as LiveChatMessage[], prev));
          } else if (data.type === 'chat:message' && data.message) {
            const incoming = data.message as LiveChatMessage;
            setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
          } else if (data.type === 'room:presence') {
            setActiveCount(typeof data.activeCount === 'number' ? data.activeCount : 0);
          }
        } catch {}
      };

      ws.onclose = () => {
        if (unmountedRef.current || usingHttpFallback) return;
        retryAttempt += 1;
        if (retryAttempt >= 2) {
          startHttpFallback();
          return;
        }
        setConnectionState('reconnecting');
        reconnectTimerRef.current = window.setTimeout(connect, 1200);
      };

      ws.onerror = () => {
        // onclose handles fallback
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (httpPollTimer !== null) {
        window.clearInterval(httpPollTimer);
      }
      if (wsRef.current) {
        try { wsRef.current.close(); } catch {}
        wsRef.current = null;
      }
    };
  }, [roomId, currentUserRole]);

  // Update presence identity on server if effectiveName changes while connected
  useEffect(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(
          JSON.stringify({
            type: 'join',
            roomId,
            senderName: effectiveName,
            senderRole: currentUserRole,
          })
        );
      } catch {}
    }
  }, [effectiveName, currentUserRole, roomId]);

  const sendMessageThroughTransport = (msg: LiveChatMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(
          JSON.stringify({
            type: 'chat:send',
            ...msg,
          })
        );
        return;
      } catch {}
    }
    fetch(`/api/live-chat/${encodeURIComponent(roomId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg),
    }).catch(() => {
      pendingQueueRef.current.push(msg);
    });
  };

  // Broadcast token gift announcements into the live chat room
  useEffect(() => {
    if (!latestGiftEvent || latestGiftEvent.id === lastBroadcastGiftIdRef.current) return;
    lastBroadcastGiftIdRef.current = latestGiftEvent.id;

    const giftMsg: LiveChatMessage = {
      id: latestGiftEvent.id,
      roomId,
      senderName: latestGiftEvent.senderName,
      senderRole: 'user',
      text: latestGiftEvent.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => (prev.some((m) => m.id === giftMsg.id) ? prev : [...prev, giftMsg]));
    sendMessageThroughTransport(giftMsg);
  }, [latestGiftEvent, roomId]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    if (!isAuthenticated && guestName.trim()) {
      try {
        localStorage.setItem('chikas_guest_chat_name', guestName.trim());
      } catch {}
    }

    const msg: LiveChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      roomId,
      senderName: effectiveName,
      senderRole: currentUserRole,
      text: text.slice(0, 500),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    setDraft('');
    sendMessageThroughTransport(msg);
  };

  if (variant === 'tiktok-overlay') {
    return (
      <div className="flex flex-col justify-end w-full pointer-events-auto">
        {/* Compact Docked Live Chat Feed (Sits cleanly below the video stage) */}
        <div className="w-full max-h-[19dvh] sm:max-h-[22dvh] overflow-y-auto px-2.5 sm:px-4 py-1.5 space-y-1.5 scrollbar-none flex flex-col">
          {messages.length === 0 ? (
            <div className="inline-flex items-center gap-2 self-start bg-white/5 border border-white/10 rounded-full px-3 py-1 text-[11px] text-white/85 max-w-full">
              <MessageSquare className="w-3.5 h-3.5 text-pink-400 shrink-0" />
              <span className="truncate">Welcome to {roomName}'s Live! Mag-chat na sa ibaba 💬</span>
            </div>
          ) : (
            messages.map((m) => {
              const isModel = m.senderRole === 'model';
              const isAdmin = m.senderRole === 'admin';
              const isGift = m.text.startsWith('🎁');
              return (
                <div
                  key={m.id}
                  className={`self-start max-w-full rounded-xl px-2.5 py-1 text-xs shadow-sm transition-all ${
                    isGift
                      ? 'bg-gradient-to-r from-amber-500/80 to-pink-600/80 border border-amber-300/60 text-white font-bold'
                      : isAdmin
                      ? 'bg-amber-600/65 border border-amber-300/60 text-white'
                      : isModel
                      ? 'bg-pink-600/55 border border-pink-400/50 text-white'
                      : 'bg-white/10 border border-white/10 text-white'
                  }`}
                >
                  <span
                    className={`font-extrabold mr-1.5 ${
                      isGift
                        ? 'text-yellow-200'
                        : isAdmin
                        ? 'text-amber-200'
                        : isModel
                        ? 'text-pink-200'
                        : 'text-cyan-300'
                    }`}
                  >
                    {isAdmin ? `👑 ${m.senderName} (Admin)` : isModel ? `${m.senderName} 👑` : m.senderName}
                  </span>
                  <span className="text-white/95 break-words leading-snug">{m.text}</span>
                </div>
              );
            })
          )}
          <div ref={listEndRef} />
        </div>

        {/* Clean Guest Name Bar (Only shown if not signed in & tapped to edit) */}
        {!isAuthenticated && (
          <div className="px-2.5 sm:px-4 pb-1 flex items-center gap-2 flex-wrap">
            {isEditingGuestName ? (
              <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-0.5 max-w-full">
                <span className="text-[10px] text-slate-300 shrink-0">Name:</span>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  onBlur={() => setIsEditingGuestName(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingGuestName(false)}
                  autoFocus
                  maxLength={24}
                  className="w-24 sm:w-28 min-w-0 bg-transparent text-[11px] text-white font-bold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsEditingGuestName(false)}
                  className="text-[10px] text-emerald-400 font-bold shrink-0 cursor-pointer"
                >
                  OK
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingGuestName(true)}
                className="inline-flex items-center gap-1 bg-white/5 hover:bg-white/15 border border-white/15 rounded-full px-2.5 py-0.5 text-[10px] text-slate-200 transition-colors cursor-pointer max-w-full"
              >
                <span className="truncate">Chatting as <strong className="text-cyan-300">{effectiveName}</strong></span>
                <Pencil className="w-2.5 h-2.5 text-slate-400 shrink-0" />
              </button>
            )}
            <span className="text-[10px] text-emerald-300/90 font-semibold shrink-0">
              • {activeCount || 1} online
            </span>
          </div>
        )}

        {/* Bottom Clean Composer + Extra Action Buttons Row */}
        <div className="px-2.5 sm:px-4 pb-2.5 sm:pb-3 pt-1 flex items-center gap-1.5 sm:gap-2 min-w-0">
          <form onSubmit={handleSend} className="flex-1 min-w-0 flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full pl-3.5 pr-1.5 py-1 shadow-xl">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                currentUserRole === 'model'
                  ? 'Reply live to audience, users & admin...'
                  : currentUserRole === 'admin'
                  ? `Message ${roomName} & audience as Admin...`
                  : `Mag-chat & mag-request kay ${roomName}...`
              }
              maxLength={500}
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder-white/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="w-8 h-8 rounded-full bg-gradient-to-r from-[#ff007f] to-[#ff3399] hover:opacity-95 disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-opacity shadow"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {actionBarExtra}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[#141822] border border-[#283148] rounded-2xl overflow-hidden shadow-xl h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#181e2c] border-b border-[#263047] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-pink-500/20 text-pink-400 shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-extrabold text-white truncate">
              {title || `Live Chat — ${roomName}`}
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              {subtitle ||
                (currentUserRole === 'model'
                  ? 'Chat live with viewers watching your stream'
                  : `Send live messages to ${roomName}`)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] shrink-0">
          <span className="flex items-center gap-1 text-cyan-300 font-bold tabular-nums">
            <Users className="w-3.5 h-3.5" />
            <span>{activeCount}</span>
          </span>
          <span
            className={`font-semibold ${
              connectionState === 'connected' ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {connectionState === 'connected' ? 'Live' : 'Syncing...'}
          </span>
        </div>
      </div>

      {/* Messages Feed */}
      <div
        className={`flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#10141d] ${
          compact ? 'min-h-[210px] max-h-[260px]' : 'min-h-[260px] max-h-[380px]'
        }`}
      >
        {messages.length === 0 ? (
          <div className="h-full min-h-[170px] flex flex-col items-center justify-center text-center px-4 text-xs text-slate-400 space-y-1.5">
            <MessageSquare className="w-6 h-6 text-slate-500" />
            <p className="font-semibold text-slate-300">No live messages yet</p>
            <p className="text-[11px] text-slate-500">
              {currentUserRole === 'model'
                ? 'Messages from users watching your live stream will appear here in real time.'
                : `Say hello to ${roomName} in the live chat below.`}
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isModel = m.senderRole === 'model';
            const isAdmin = m.senderRole === 'admin';
            const isSelf = m.senderName === effectiveName && m.senderRole === currentUserRole;
            return (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 text-xs border transition-colors ${
                  isAdmin
                    ? 'bg-amber-950/35 border-amber-500/45'
                    : isModel
                    ? 'bg-pink-950/35 border-pink-500/40'
                    : isSelf
                    ? 'bg-cyan-950/35 border-cyan-500/40'
                    : 'bg-[#171c29] border-[#242c40]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isAdmin ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    ) : isModel ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    )}
                    <span
                      className={`font-bold truncate ${
                        isAdmin ? 'text-amber-300' : isModel ? 'text-pink-300' : 'text-cyan-300'
                      }`}
                    >
                      {isAdmin ? `👑 ${m.senderName} (Admin)` : isModel ? `${m.senderName} (Model)` : m.senderName}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0 tabular-nums">
                    {m.timestamp}
                  </span>
                </div>
                <p className="text-slate-100 leading-snug break-words">{m.text}</p>
              </div>
            );
          })
        )}
        <div ref={listEndRef} />
      </div>

      {/* Chat Composer */}
      <div className="p-3 bg-[#161b26] border-t border-[#263047] space-y-2 shrink-0">
        {!isAuthenticated && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 flex-1 min-w-[160px]">
              <span className="text-slate-400 shrink-0">Chat Name:</span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Enter your name"
                maxLength={32}
                className="flex-1 min-w-0 bg-[#10141d] border border-[#2d374f] rounded-lg px-2.5 py-1 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            {onRequestAuth && (
              <button
                type="button"
                onClick={onRequestAuth}
                className="text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer shrink-0"
              >
                Log In / Register
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              currentUserRole === 'model'
                ? 'Reply live to audience, users & admin...'
                : currentUserRole === 'admin'
                ? `Message ${roomName} & viewers as Admin...`
                : `Chat live & request to ${roomName}...`
            }
            maxLength={500}
            className="flex-1 min-w-0 bg-[#10141d] border border-[#2d374f] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-pink-500"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-95 disabled:opacity-45 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow shrink-0 cursor-pointer transition-opacity"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
