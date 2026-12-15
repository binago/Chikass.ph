import crypto from 'crypto';

type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

interface ReqLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY', 'BAYADGATE_SECRET', 'BAYADGATE_KEY', 'BAYADGATE_API_KEY', 'BayadGate', 'BAYADGATE',
  'PAYMONGO_SECRET_KEY', 'PAYMONGO_SECRET', 'PAYMONGO_KEY',
  'XENDIT_SECRET_KEY', 'XENDIT_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_KEY', 'MAYA_SECRET_KEY', 'MAYA_KEY', 'PAYREX_SECRET_KEY', 'PAYREX_KEY',
  'PAYMENT_GATEWAY_SECRET_KEY', 'PAYMENT_SECRET_KEY', 'GATEWAY_SECRET_KEY', 'GCASH_SECRET_KEY', 'GCASH_SECRET', 'GCASH_KEY', 'PAYMENT_KEY', 'SECRET_KEY',
];
const KNOWN_MID_VARS = ['BAYADGATE_MERCHANT_ID', 'BAYADGATE_MID', 'MERCHANT_ID', 'MID'];
const EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

function firstHeader(val: string | string[] | undefined): string {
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
  if (!secretKey || !envName) return { configured: false, provider: null as GatewayProvider | null, secretKey: null, merchantId: null, mode: 'unknown' };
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
  const mode = /test|sandbox|development/i.test(secretKey) || secretKey.startsWith('xnd_development_') ? 'test' : /live|production/i.test(secretKey) || secretKey.startsWith('xnd_production_') ? 'live' : 'unknown';
  return { configured: true, provider, secretKey, merchantId, mode };
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const gw = detectGateway();
  if (!gw.configured || !gw.secretKey || !gw.provider) {
    return res.status(503).json({ configured: false, error: 'Payment gateway secret key is not configured on the server yet.' });
  }
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const amountNum = typeof body?.amount === 'number' ? body.amount : Number(body?.amount);
  if (!Number.isFinite(amountNum) || Math.floor(amountNum) !== amountNum || amountNum < 50 || amountNum > 100000) {
    return res.status(400).json({ error: 'Invalid cash-in amount. Must be a whole number from ₱50 to ₱100,000.' });
  }
  const username = (typeof body?.username === 'string' ? body.username.trim().replace(/^@/, '') : '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48);
  if (!username) return res.status(400).json({ error: 'Valid registered username is required.' });

  const host = (firstHeader(req.headers?.['x-forwarded-host']) || firstHeader(req.headers?.host) || 'localhost:3000').split(',')[0].trim();
  const proto = (firstHeader(req.headers?.['x-forwarded-proto']) || 'https').split(',')[0].trim() === 'http' ? 'http' : 'https';
  const origin = `${proto}://${host}`;
  const localOrderRef = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const basicAuth = `Basic ${Buffer.from(`${gw.secretKey}:`).toString('base64')}`;

  try {
    let sessionId = '';
    let checkoutUrl = '';
    if (gw.provider === 'bayadgate') {
      if (!gw.merchantId) return res.status(400).json({ error: 'BayadGate requires BAYADGATE_MERCHANT_ID.' });
      const fields: Record<string, string> = {
        merchant_id: gw.merchantId,
        order_id: localOrderRef,
        amount: amountNum.toFixed(2),
        redirect_url: `${origin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(localOrderRef)}`,
        notify_url: `${origin}/api/payments/bayadgate-webhook`,
      };
      const chain = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('&');
      fields.sign = crypto.createHash('md5').update(`${chain}&key=${gw.secretKey}`).digest('hex');
      const r = await fetch('https://bayadgate.com/api/checkout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields).toString(),
      });
      const p = (await r.json()) as Record<string, any>;
      checkoutUrl = p?.checkout_url || p?.qr_url || p?.url || p?.data?.checkout_url || p?.data?.qr_url || '';
      if (!r.ok || !checkoutUrl) return res.status(502).json({ error: p?.message || p?.error || 'BayadGate checkout failed.' });
      sessionId = p?.trade_no || p?.order_id || localOrderRef;
    } else if (gw.provider === 'paymongo') {
      const r = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
        method: 'POST',
        headers: { Authorization: basicAuth, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          data: {
            attributes: {
              billing: { name: `@${username}` },
              description: `CHIKAS.PH Credit Cash-In for @${username}`,
              line_items: [{ currency: 'PHP', amount: amountNum * 100, name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`, quantity: 1 }],
              payment_method_types: ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'],
              reference_number: localOrderRef,
              success_url: `${origin}/?payment_status=success&provider=paymongo&order_ref=${encodeURIComponent(localOrderRef)}`,
              cancel_url: `${origin}/?payment_status=cancelled&provider=paymongo`,
            },
          },
        }),
      });
      const p = (await r.json()) as any;
      if (!r.ok || !p?.data?.id || !p?.data?.attributes?.checkout_url) return res.status(502).json({ error: p?.errors?.[0]?.detail || 'PayMongo checkout failed.' });
      sessionId = p.data.id;
      checkoutUrl = p.data.attributes.checkout_url;
    } else if (gw.provider === 'xendit') {
      const r = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: { Authorization: basicAuth, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          external_id: localOrderRef, amount: amountNum, currency: 'PHP', description: `CHIKAS.PH Wallet Cash-In for @${username}`,
          success_redirect_url: `${origin}/?payment_status=success&provider=xendit&order_ref=${encodeURIComponent(localOrderRef)}`,
          failure_redirect_url: `${origin}/?payment_status=cancelled&provider=xendit`,
        }),
      });
      const p = (await r.json()) as any;
      if (!r.ok || !p?.id || !p?.invoice_url) return res.status(502).json({ error: p?.message || 'Xendit invoice failed.' });
      sessionId = p.id;
      checkoutUrl = p.invoice_url;
    } else if (gw.provider === 'payrex') {
      const form = new URLSearchParams({
        currency: 'PHP', 'payment_methods[0]': 'gcash', 'payment_methods[1]': 'maya', 'payment_methods[2]': 'qrph', 'payment_methods[3]': 'card',
        'line_items[0][name]': `CHIKAS.PH Wallet Cash-In (₱${amountNum})`, 'line_items[0][amount]': String(amountNum * 100), 'line_items[0][quantity]': '1',
        success_url: `${origin}/?payment_status=success&provider=payrex&order_ref=${encodeURIComponent(localOrderRef)}`,
        cancel_url: `${origin}/?payment_status=cancelled&provider=payrex`,
      });
      const r = await fetch('https://api.payrexhq.com/checkout_sessions', {
        method: 'POST', headers: { Authorization: basicAuth, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form.toString(),
      });
      const p = (await r.json()) as any;
      if (!r.ok || !p?.id || !p?.url) return res.status(502).json({ error: p?.error?.message || 'PayRex checkout failed.' });
      sessionId = p.id;
      checkoutUrl = p.url;
    } else if (gw.provider === 'stripe') {
      const form = new URLSearchParams({
        mode: 'payment',
        success_url: `${origin}/?payment_status=success&provider=stripe&order_ref=${encodeURIComponent(localOrderRef)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/?payment_status=cancelled&provider=stripe`,
        'line_items[0][price_data][currency]': 'php',
        'line_items[0][price_data][product_data][name]': `CHIKAS.PH Wallet Cash-In (₱${amountNum})`,
        'line_items[0][price_data][unit_amount]': String(amountNum * 100),
        'line_items[0][quantity]': '1',
      });
      const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST', headers: { Authorization: `Bearer ${gw.secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form.toString(),
      });
      const p = (await r.json()) as any;
      if (!r.ok || !p?.id || !p?.url) return res.status(502).json({ error: p?.error?.message || 'Stripe checkout failed.' });
      sessionId = p.id;
      checkoutUrl = p.url;
    } else if (gw.provider === 'maya') {
      const baseUrl = gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
      const r = await fetch(`${baseUrl}/checkout/v1/checkouts`, {
        method: 'POST',
        headers: { Authorization: basicAuth, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalAmount: { value: amountNum, currency: 'PHP' }, requestReferenceNumber: localOrderRef,
          redirectUrl: {
            success: `${origin}/?payment_status=success&provider=maya&order_ref=${encodeURIComponent(localOrderRef)}`,
            failure: `${origin}/?payment_status=cancelled&provider=maya`,
            cancel: `${origin}/?payment_status=cancelled&provider=maya`,
          },
          items: [{ name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`, quantity: 1, totalAmount: { value: amountNum, currency: 'PHP' } }],
        }),
      });
      const p = (await r.json()) as any;
      if (!r.ok || !p?.checkoutId || !p?.redirectUrl) return res.status(502).json({ error: p?.message || 'Maya checkout failed.' });
      sessionId = p.checkoutId;
      checkoutUrl = p.redirectUrl;
    }

    return res.status(200).json({ sessionId, orderRef: localOrderRef, checkoutUrl, provider: gw.provider, mode: gw.mode, amount: amountNum, status: 'pending' });
  } catch {
    return res.status(502).json({ error: 'Unable to reach payment gateway right now.' });
  }
}
