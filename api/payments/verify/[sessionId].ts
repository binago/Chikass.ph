type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

interface ReqLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY', 'BAYADGATE_SECRET', 'BAYADGATE_KEY', 'BAYADGATE_API_KEY', 'BayadGate', 'BAYADGATE',
  'PAYMONGO_SECRET_KEY', 'PAYMONGO_SECRET', 'PAYMONGO_KEY', 'XENDIT_SECRET_KEY', 'XENDIT_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_KEY',
  'MAYA_SECRET_KEY', 'MAYA_KEY', 'PAYREX_SECRET_KEY', 'PAYREX_KEY', 'PAYMENT_GATEWAY_SECRET_KEY', 'PAYMENT_SECRET_KEY', 'GATEWAY_SECRET_KEY',
];
const EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

function detectGateway() {
  let envName: string | null = null;
  let secretKey: string | null = null;
  for (const k of KNOWN_GATEWAY_ENV_VARS) {
    const v = process.env[k]?.trim();
    if (v) { envName = k; secretKey = v; break; }
  }
  if (!secretKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (EXCLUSIONS.test(k) || typeof v !== 'string') continue;
      const t = v.trim();
      if (t.length > 8 && (/^(sk_live_|sk_test_|rk_live_|rk_test_|xnd_development_|xnd_production_|sk-)/.test(t) || /(BAYADGATE|PAYMONGO|XENDIT|STRIPE|MAYA|PAYREX|PAYMENT|GATEWAY|GCASH|CHECKOUT|SECRET)/i.test(k))) {
        envName = k; secretKey = t; break;
      }
    }
  }
  if (!secretKey || !envName) return { configured: false, provider: null as GatewayProvider | null, secretKey: null, mode: 'unknown' };
  let provider: GatewayProvider = 'paymongo';
  const explicit = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase();
  if (explicit === 'bayadgate' || explicit === 'paymongo' || explicit === 'xendit' || explicit === 'stripe' || explicit === 'maya' || explicit === 'payrex') provider = explicit;
  else if (/bayadgate/i.test(envName)) provider = 'bayadgate';
  else if (/xendit/i.test(envName) || secretKey.startsWith('xnd_')) provider = 'xendit';
  else if (/maya/i.test(envName) || secretKey.startsWith('sk-')) provider = 'maya';
  else if (/payrex/i.test(envName)) provider = 'payrex';
  else if (/stripe/i.test(envName) || secretKey.startsWith('sk_test_51') || secretKey.startsWith('sk_live_51') || secretKey.startsWith('rk_')) provider = 'stripe';
  const mode = /test|sandbox|development/i.test(secretKey) || secretKey.startsWith('xnd_development_') ? 'test' : /live|production/i.test(secretKey) || secretKey.startsWith('xnd_production_') ? 'live' : 'unknown';
  return { configured: true, provider, secretKey, mode };
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const rawId = firstParam(req.query?.sessionId);
  if (!rawId || !/^[a-zA-Z0-9_-]{4,140}$/.test(rawId)) return res.status(400).json({ error: 'Invalid payment session ID.' });
  const gw = detectGateway();
  if (!gw.configured || !gw.secretKey || !gw.provider) return res.status(503).json({ error: 'Payment gateway not configured.' });

  const basicAuth = `Basic ${Buffer.from(`${gw.secretKey}:`).toString('base64')}`;
  try {
    let paid = false;
    let statusLabel = 'pending';
    if (gw.provider === 'paymongo') {
      const r = await fetch(`https://api.paymongo.com/v1/checkout_sessions/${encodeURIComponent(rawId)}`, { headers: { Authorization: basicAuth, Accept: 'application/json' } });
      const d = (await r.json()) as any;
      const attrs = d?.data?.attributes;
      paid = attrs?.payment_intent?.attributes?.status === 'succeeded' || (Array.isArray(attrs?.payments) && attrs.payments.some((p: any) => p.attributes?.status === 'paid'));
      statusLabel = paid ? 'paid' : attrs?.status || 'pending';
    } else if (gw.provider === 'xendit') {
      const r = await fetch(`https://api.xendit.co/v2/invoices/${encodeURIComponent(rawId)}`, { headers: { Authorization: basicAuth } });
      const d = (await r.json()) as any;
      paid = d?.status === 'PAID' || d?.status === 'SETTLED';
      statusLabel = d?.status || 'pending';
    } else if (gw.provider === 'payrex') {
      const r = await fetch(`https://api.payrexhq.com/checkout_sessions/${encodeURIComponent(rawId)}`, { headers: { Authorization: basicAuth } });
      const d = (await r.json()) as any;
      paid = d?.status === 'completed' || d?.payment_intent?.status === 'succeeded';
      statusLabel = d?.status || 'pending';
    } else if (gw.provider === 'stripe') {
      const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(rawId)}`, { headers: { Authorization: `Bearer ${gw.secretKey}` } });
      const d = (await r.json()) as any;
      paid = d?.payment_status === 'paid';
      statusLabel = d?.payment_status || d?.status || 'pending';
    } else if (gw.provider === 'maya') {
      const baseUrl = gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
      const r = await fetch(`${baseUrl}/checkout/v1/checkouts/${encodeURIComponent(rawId)}`, { headers: { Authorization: basicAuth } });
      const d = (await r.json()) as any;
      paid = d?.paymentStatus === 'PAYMENT_SUCCESS' || d?.status === 'COMPLETED';
      statusLabel = d?.paymentStatus || d?.status || 'pending';
    }
    return res.status(200).json({ sessionId: rawId, paid, alreadyCredited: false, amount: 0, username: '', modelName: 'CHIKAS.PH Credit', provider: gw.provider, status: statusLabel });
  } catch {
    return res.status(502).json({ error: 'Unable to verify payment status with gateway.' });
  }
}
