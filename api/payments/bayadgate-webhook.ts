import crypto from 'crypto';

interface ReqLike {
  method?: string;
  body?: unknown;
}

interface ResLike {
  status: (code: number) => ResLike;
  send: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const KNOWN_KEYS = ['BAYADGATE_SECRET_KEY', 'BAYADGATE_SECRET', 'BAYADGATE_KEY', 'BAYADGATE_API_KEY', 'BayadGate', 'BAYADGATE', 'PAYMENT_GATEWAY_SECRET_KEY', 'SECRET_KEY'];

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method not allowed');
  }
  let secretKey = '';
  for (const k of KNOWN_KEYS) {
    const v = process.env[k]?.trim();
    if (v) { secretKey = v; break; }
  }
  if (!secretKey) return res.status(503).send('Gateway not configured');

  const rawBody = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawBody)) {
    if (v !== undefined && v !== null) fields[k] = String(v);
  }
  const incomingSign = (fields.sign || '').trim().toLowerCase();
  const chain = Object.keys(fields).filter((k) => k !== 'sign' && fields[k] !== '').sort().map((k) => `${k}=${fields[k]}`).join('&');
  const expectedSign = crypto.createHash('md5').update(`${chain}&key=${secretKey}`).digest('hex').toLowerCase();

  if (!incomingSign || incomingSign.length !== expectedSign.length || !crypto.timingSafeEqual(Buffer.from(incomingSign), Buffer.from(expectedSign))) {
    return res.status(403).send('Invalid signature');
  }
  return res.status(200).send('OK');
}
