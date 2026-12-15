type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

interface ReqLike {
  method?: string;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY', 'BAYADGATE_SECRET', 'BAYADGATE_KEY', 'BAYADGATE_API_KEY', 'BayadGate', 'BAYADGATE',
  'PAYMONGO_SECRET_KEY', 'PAYMONGO_SECRET', 'PAYMONGO_KEY',
  'XENDIT_SECRET_KEY', 'XENDIT_KEY',
  'STRIPE_SECRET_KEY', 'STRIPE_KEY',
  'MAYA_SECRET_KEY', 'MAYA_KEY',
  'PAYREX_SECRET_KEY', 'PAYREX_KEY',
  'PAYMENT_GATEWAY_SECRET_KEY', 'PAYMENT_SECRET_KEY', 'GATEWAY_SECRET_KEY', 'GCASH_SECRET_KEY', 'GCASH_SECRET', 'GCASH_KEY', 'PAYMENT_KEY', 'SECRET_KEY',
];

const KNOWN_MID_VARS = ['BAYADGATE_MERCHANT_ID', 'BAYADGATE_MID', 'MERCHANT_ID', 'MID'];
const EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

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
  if (!secretKey || !envName) return { configured: false, provider: null as GatewayProvider | null, envVarName: null, merchantId: null, mode: 'unknown' };

  let merchantId: string | null = null;
  for (const m of KNOWN_MID_VARS) {
    const v = process.env[m]?.trim();
    if (v) { merchantId = v; break; }
  }

  let provider: GatewayProvider = 'paymongo';
  const explicit = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase();
  if (explicit === 'bayadgate' || explicit === 'paymongo' || explicit === 'xendit' || explicit === 'stripe' || explicit === 'maya' || explicit === 'payrex') {
    provider = explicit;
  } else if (/bayadgate/i.test(envName)) provider = 'bayadgate';
  else if (/xendit/i.test(envName) || secretKey.startsWith('xnd_')) provider = 'xendit';
  else if (/maya/i.test(envName) || secretKey.startsWith('sk-')) provider = 'maya';
  else if (/payrex/i.test(envName)) provider = 'payrex';
  else if (/stripe/i.test(envName) || secretKey.startsWith('sk_test_51') || secretKey.startsWith('sk_live_51') || secretKey.startsWith('rk_')) provider = 'stripe';

  const mode = /test|sandbox|development/i.test(secretKey) || secretKey.startsWith('xnd_development_')
    ? 'test'
    : /live|production/i.test(secretKey) || secretKey.startsWith('xnd_production_')
      ? 'live'
      : 'unknown';

  return { configured: true, provider, envVarName: envName, merchantId, mode };
}

export default function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const gw = detectGateway();
  const methodsMap: Record<GatewayProvider, string[]> = {
    bayadgate: ['gcash', 'maya', 'gotyme', 'qrph', 'bank_transfer'],
    paymongo: ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'],
    xendit: ['GCASH', 'PAYMAYA', 'GRABPAY', 'QRPH'],
    payrex: ['gcash', 'maya', 'qrph', 'card'],
    maya: ['maya', 'card', 'qrph'],
    stripe: ['card'],
  };
  const needsMid = gw.provider === 'bayadgate' && !gw.merchantId;
  return res.status(200).json({
    configured: gw.configured,
    provider: gw.provider,
    envVarName: gw.envVarName,
    hasMerchantId: Boolean(gw.merchantId),
    mode: gw.mode,
    supportedMethods: gw.provider ? methodsMap[gw.provider] : [],
    message: !gw.configured
      ? 'Walang naka-detect na BayadGate o payment gateway secret key sa server environment yet.'
      : needsMid
        ? `Na-detect ang BayadGate secret key (${gw.envVarName}), pero kailangan din ng BAYADGATE_MERCHANT_ID.`
        : `Payment gateway secret key detected (${gw.provider?.toUpperCase()} • ${gw.mode} mode). Ready to test Cash-In.`,
  });
}
