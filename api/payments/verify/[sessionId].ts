import { basicAuthHeader, detectPaymentGateway } from '../../_shared/payments';
import { firstQueryString, VercelApiRequest, VercelApiResponse } from '../../_shared/whitetrafsa';

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawId = firstQueryString(req.query.sessionId);
  if (!rawId || !/^[a-zA-Z0-9_-]{4,140}$/.test(rawId)) {
    return res.status(400).json({ error: 'Invalid payment session ID.' });
  }

  const gw = detectPaymentGateway();
  if (!gw.configured || !gw.secretKey || !gw.provider) {
    return res.status(503).json({ error: 'Payment gateway is not configured on the server.' });
  }

  try {
    let paid = false;
    let statusLabel = 'pending';

    if (gw.provider === 'paymongo') {
      const resp = await fetch(`https://api.paymongo.com/v1/checkout_sessions/${encodeURIComponent(rawId)}`, {
        headers: { Authorization: basicAuthHeader(gw.secretKey), Accept: 'application/json' },
      });
      const data = (await resp.json()) as {
        data?: {
          attributes?: {
            payment_intent?: { attributes?: { status?: string } };
            payments?: Array<{ attributes?: { status?: string } }>;
            status?: string;
          };
        };
      };
      const attrs = data?.data?.attributes;
      const piStatus = attrs?.payment_intent?.attributes?.status;
      const hasPaidPayment = Array.isArray(attrs?.payments) && attrs.payments.some((p) => p.attributes?.status === 'paid');
      paid = piStatus === 'succeeded' || hasPaidPayment;
      statusLabel = paid ? 'paid' : attrs?.status || piStatus || 'pending';
    } else if (gw.provider === 'xendit') {
      const resp = await fetch(`https://api.xendit.co/v2/invoices/${encodeURIComponent(rawId)}`, {
        headers: { Authorization: basicAuthHeader(gw.secretKey) },
      });
      const data = (await resp.json()) as { status?: string };
      paid = data?.status === 'PAID' || data?.status === 'SETTLED';
      statusLabel = data?.status || 'pending';
    } else if (gw.provider === 'payrex') {
      const resp = await fetch(`https://api.payrexhq.com/checkout_sessions/${encodeURIComponent(rawId)}`, {
        headers: { Authorization: basicAuthHeader(gw.secretKey) },
      });
      const data = (await resp.json()) as { status?: string; payment_intent?: { status?: string } };
      paid = data?.status === 'completed' || data?.payment_intent?.status === 'succeeded';
      statusLabel = data?.status || 'pending';
    } else if (gw.provider === 'stripe') {
      const resp = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(rawId)}`, {
        headers: { Authorization: `Bearer ${gw.secretKey}` },
      });
      const data = (await resp.json()) as { payment_status?: string; status?: string };
      paid = data?.payment_status === 'paid';
      statusLabel = data?.payment_status || data?.status || 'pending';
    } else if (gw.provider === 'maya') {
      const baseUrl = gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
      const resp = await fetch(`${baseUrl}/checkout/v1/checkouts/${encodeURIComponent(rawId)}`, {
        headers: { Authorization: basicAuthHeader(gw.secretKey) },
      });
      const data = (await resp.json()) as { paymentStatus?: string; status?: string };
      paid = data?.paymentStatus === 'PAYMENT_SUCCESS' || data?.status === 'COMPLETED';
      statusLabel = data?.paymentStatus || data?.status || 'pending';
    }

    return res.status(200).json({
      sessionId: rawId,
      paid,
      alreadyCredited: false,
      amount: 0,
      username: '',
      modelName: 'CHIKAS.PH Credit',
      provider: gw.provider,
      status: statusLabel,
    });
  } catch {
    return res.status(502).json({ error: 'Unable to verify payment status with gateway.' });
  }
}
