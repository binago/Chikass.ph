import {
  basicAuthHeader,
  bayadgateSign,
  detectPaymentGateway,
  resolveSafeReturnOrigin,
} from '../_shared/payments';
import { VercelApiRequest, VercelApiResponse } from '../_shared/whitetrafsa';

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const gw = detectPaymentGateway();
  if (!gw.configured || !gw.secretKey || !gw.provider) {
    return res.status(503).json({
      configured: false,
      error:
        'Payment gateway secret key is not configured on the server yet. Add PAYMONGO_SECRET_KEY or BAYADGATE_SECRET_KEY in Vercel Environment Variables.',
    });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const amountNum = typeof body?.amount === 'number' ? body.amount : Number(body?.amount);
  if (!Number.isFinite(amountNum) || Math.floor(amountNum) !== amountNum || amountNum < 50 || amountNum > 100000) {
    return res.status(400).json({ error: 'Invalid cash-in amount. Must be a whole number from ₱50 to ₱100,000.' });
  }

  const rawUsername = typeof body?.username === 'string' ? body.username.trim().replace(/^@/, '') : '';
  const username = rawUsername.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48);
  if (!username) {
    return res.status(400).json({ error: 'Valid registered username is required.' });
  }

  const origin = resolveSafeReturnOrigin(req, body?.returnUrl);
  const localOrderRef = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    let sessionId = '';
    let checkoutUrl = '';

    if (gw.provider === 'bayadgate') {
      if (!gw.merchantId) {
        return res.status(400).json({
          error: 'BayadGate requires BAYADGATE_MERCHANT_ID alongside your BayadGate secret key.',
        });
      }
      const successUrl = `${origin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(localOrderRef)}`;
      const notifyUrl = `${origin}/api/payments/bayadgate-webhook`;
      const fields: Record<string, string> = {
        merchant_id: gw.merchantId,
        order_id: localOrderRef,
        amount: amountNum.toFixed(2),
        redirect_url: successUrl,
        notify_url: notifyUrl,
      };
      fields.sign = bayadgateSign(fields, gw.secretKey);

      const response = await fetch('https://bayadgate.com/api/checkout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields).toString(),
      });
      const payload = (await response.json()) as {
        checkout_url?: string;
        qr_url?: string;
        url?: string;
        trade_no?: string;
        order_id?: string;
        message?: string;
        error?: string;
        data?: { checkout_url?: string; qr_url?: string };
      };
      const resolvedUrl =
        payload?.checkout_url || payload?.qr_url || payload?.url || payload?.data?.checkout_url || payload?.data?.qr_url || '';
      if (!response.ok || !resolvedUrl) {
        return res.status(502).json({
          error: payload?.message || payload?.error || 'BayadGate checkout creation failed.',
        });
      }
      sessionId = payload?.trade_no || payload?.order_id || localOrderRef;
      checkoutUrl = resolvedUrl;
    } else if (gw.provider === 'paymongo') {
      const successUrl = `${origin}/?payment_status=success&provider=paymongo&order_ref=${encodeURIComponent(localOrderRef)}`;
      const cancelUrl = `${origin}/?payment_status=cancelled&provider=paymongo`;

      const response = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
        method: 'POST',
        headers: {
          Authorization: basicAuthHeader(gw.secretKey),
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          data: {
            attributes: {
              billing: { name: `@${username}` },
              description: `CHIKAS.PH Credit Cash-In for @${username}`,
              line_items: [
                {
                  currency: 'PHP',
                  amount: amountNum * 100,
                  name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`,
                  quantity: 1,
                  description: `Credit Top-Up for @${username}`,
                },
              ],
              payment_method_types: ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'],
              reference_number: localOrderRef,
              send_email_receipt: false,
              show_description: true,
              show_line_items: true,
              success_url: successUrl,
              cancel_url: cancelUrl,
            },
          },
        }),
      });
      const payload = (await response.json()) as {
        data?: { id?: string; attributes?: { checkout_url?: string } };
        errors?: Array<{ detail?: string }>;
      };
      if (!response.ok || !payload?.data?.id || !payload?.data?.attributes?.checkout_url) {
        return res.status(502).json({ error: payload?.errors?.[0]?.detail || 'PayMongo checkout creation failed.' });
      }
      sessionId = payload.data.id;
      checkoutUrl = payload.data.attributes.checkout_url;
    } else if (gw.provider === 'xendit') {
      const successUrl = `${origin}/?payment_status=success&provider=xendit&order_ref=${encodeURIComponent(localOrderRef)}`;
      const failureUrl = `${origin}/?payment_status=cancelled&provider=xendit`;

      const response = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: {
          Authorization: basicAuthHeader(gw.secretKey),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          external_id: localOrderRef,
          amount: amountNum,
          currency: 'PHP',
          description: `CHIKAS.PH Wallet Cash-In for @${username}`,
          success_redirect_url: successUrl,
          failure_redirect_url: failureUrl,
        }),
      });
      const payload = (await response.json()) as { id?: string; invoice_url?: string; message?: string };
      if (!response.ok || !payload?.id || !payload?.invoice_url) {
        return res.status(502).json({ error: payload?.message || 'Xendit invoice creation failed.' });
      }
      sessionId = payload.id;
      checkoutUrl = payload.invoice_url;
    } else if (gw.provider === 'payrex') {
      const successUrl = `${origin}/?payment_status=success&provider=payrex&order_ref=${encodeURIComponent(localOrderRef)}`;
      const cancelUrl = `${origin}/?payment_status=cancelled&provider=payrex`;

      const form = new URLSearchParams();
      form.append('currency', 'PHP');
      form.append('payment_methods[0]', 'gcash');
      form.append('payment_methods[1]', 'maya');
      form.append('payment_methods[2]', 'qrph');
      form.append('payment_methods[3]', 'card');
      form.append('line_items[0][name]', `CHIKAS.PH Wallet Cash-In (₱${amountNum})`);
      form.append('line_items[0][amount]', String(amountNum * 100));
      form.append('line_items[0][quantity]', '1');
      form.append('success_url', successUrl);
      form.append('cancel_url', cancelUrl);

      const response = await fetch('https://api.payrexhq.com/checkout_sessions', {
        method: 'POST',
        headers: {
          Authorization: basicAuthHeader(gw.secretKey),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      const payload = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!response.ok || !payload?.id || !payload?.url) {
        return res.status(502).json({ error: payload?.error?.message || 'PayRex checkout creation failed.' });
      }
      sessionId = payload.id;
      checkoutUrl = payload.url;
    } else if (gw.provider === 'stripe') {
      const successUrl = `${origin}/?payment_status=success&provider=stripe&order_ref=${encodeURIComponent(localOrderRef)}&session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${origin}/?payment_status=cancelled&provider=stripe`;

      const form = new URLSearchParams();
      form.append('mode', 'payment');
      form.append('success_url', successUrl);
      form.append('cancel_url', cancelUrl);
      form.append('line_items[0][price_data][currency]', 'php');
      form.append('line_items[0][price_data][product_data][name]', `CHIKAS.PH Wallet Cash-In (₱${amountNum})`);
      form.append('line_items[0][price_data][unit_amount]', String(amountNum * 100));
      form.append('line_items[0][quantity]', '1');

      const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${gw.secretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      const payload = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!response.ok || !payload?.id || !payload?.url) {
        return res.status(502).json({ error: payload?.error?.message || 'Stripe checkout creation failed.' });
      }
      sessionId = payload.id;
      checkoutUrl = payload.url;
    } else if (gw.provider === 'maya') {
      const baseUrl = gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
      const successUrl = `${origin}/?payment_status=success&provider=maya&order_ref=${encodeURIComponent(localOrderRef)}`;
      const cancelUrl = `${origin}/?payment_status=cancelled&provider=maya`;

      const response = await fetch(`${baseUrl}/checkout/v1/checkouts`, {
        method: 'POST',
        headers: {
          Authorization: basicAuthHeader(gw.secretKey),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          totalAmount: { value: amountNum, currency: 'PHP' },
          requestReferenceNumber: localOrderRef,
          redirectUrl: { success: successUrl, failure: cancelUrl, cancel: cancelUrl },
          items: [
            {
              name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`,
              quantity: 1,
              totalAmount: { value: amountNum, currency: 'PHP' },
            },
          ],
        }),
      });
      const payload = (await response.json()) as { checkoutId?: string; redirectUrl?: string; message?: string };
      if (!response.ok || !payload?.checkoutId || !payload?.redirectUrl) {
        return res.status(502).json({ error: payload?.message || 'Maya checkout creation failed.' });
      }
      sessionId = payload.checkoutId;
      checkoutUrl = payload.redirectUrl;
    }

    return res.status(200).json({
      sessionId,
      orderRef: localOrderRef,
      checkoutUrl,
      provider: gw.provider,
      mode: gw.mode,
      amount: amountNum,
      status: 'pending',
    });
  } catch {
    return res.status(502).json({ error: 'Unable to reach payment gateway right now. Please try again.' });
  }
}
