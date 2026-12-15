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
    return res.status(200).json({
      ok: false,
      configured: false,
      readyForCashIn: false,
      provider: null,
      mode: 'unknown',
      message:
        'Walang BayadGate o payment secret key na naka-load sa server environment. Idagdag ang `BayadGate` / `BAYADGATE_SECRET_KEY` (at `BAYADGATE_MERCHANT_ID`) sa Vercel Environment Variables.',
    });
  }

  try {
    if (gw.provider === 'bayadgate') {
      if (!gw.merchantId) {
        return res.status(200).json({
          ok: false,
          configured: true,
          readyForCashIn: false,
          provider: 'bayadgate',
          mode: gw.mode,
          message: `BayadGate secret key (${gw.envVarName}) detected, pero kulang pa ng BAYADGATE_MERCHANT_ID sa Environment Variables.`,
        });
      }

      const probeOrigin = resolveSafeReturnOrigin(req, '');
      const probeOrderId = `PROBE_${Date.now()}`;
      const probeFields: Record<string, string> = {
        merchant_id: gw.merchantId,
        order_id: probeOrderId,
        amount: '50.00',
        redirect_url: `${probeOrigin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(probeOrderId)}`,
      };
      probeFields.sign = bayadgateSign(probeFields, gw.secretKey);

      const upstream = await fetch('https://bayadgate.com/api/checkout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(probeFields).toString(),
      });
      const rawText = await upstream.text();
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {};
      }
      const checkoutLink =
        (parsed.checkout_url as string) ||
        (parsed.qr_url as string) ||
        (parsed.url as string) ||
        ((parsed.data as Record<string, unknown> | undefined)?.checkout_url as string) ||
        '';
      const isHealthy = upstream.ok && Boolean(checkoutLink);
      return res.status(200).json({
        ok: isHealthy,
        configured: true,
        readyForCashIn: isHealthy,
        provider: 'bayadgate',
        mode: gw.mode,
        httpStatus: upstream.status,
        message: isHealthy
          ? '✅ Verified! BayadGate secret key & Merchant ID ay active at nakagawa ng live checkout URL para sa User Cash-In!'
          : `Na-detect ang BayadGate key, pero nag-respond ng error ang BayadGate API (HTTP ${upstream.status}${typeof parsed.message === 'string' ? `: ${parsed.message}` : ''}).`,
      });
    }

    let checkUrl = '';
    if (gw.provider === 'paymongo') {
      checkUrl = 'https://api.paymongo.com/v1/webhooks';
    } else if (gw.provider === 'xendit') {
      checkUrl = 'https://api.xendit.co/balance';
    } else if (gw.provider === 'stripe') {
      checkUrl = 'https://api.stripe.com/v1/balance';
    } else if (gw.provider === 'payrex') {
      checkUrl = 'https://api.payrexhq.com/checkout_sessions';
    } else {
      const validFormat = gw.secretKey.startsWith('sk-');
      return res.status(200).json({
        ok: validFormat,
        configured: true,
        readyForCashIn: validFormat,
        provider: gw.provider,
        mode: gw.mode,
        message: validFormat
          ? `Maya secret key (${gw.mode}) is loaded and ready for Cash-In.`
          : 'Maya secret key format appears invalid (expected sk-...).',
      });
    }

    const upstream = await fetch(checkUrl, {
      method: 'GET',
      headers: {
        Authorization: basicAuthHeader(gw.secretKey),
        Accept: 'application/json',
      },
    });

    const isHealthy = upstream.ok;
    return res.status(200).json({
      ok: isHealthy,
      configured: true,
      readyForCashIn: isHealthy,
      provider: gw.provider,
      mode: gw.mode,
      httpStatus: upstream.status,
      message: isHealthy
        ? `✅ Verified! ${gw.provider.toUpperCase()} (${gw.mode} mode) secret key is active and ready for User Cash-In!`
        : `Secret key found (${gw.provider.toUpperCase()}), pero nag-return ng HTTP ${upstream.status} mula sa payment gateway API.`,
    });
  } catch {
    return res.status(502).json({
      ok: false,
      configured: true,
      readyForCashIn: false,
      provider: gw.provider,
      mode: gw.mode,
      message: 'Hindi maabot ang payment gateway server sa ngayon. Subukan ulit pagkatapos ng ilang segundo.',
    });
  }
}
