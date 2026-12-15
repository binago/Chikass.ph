import { detectPaymentGateway, getGatewaySupportedMethods } from '../_shared/payments';
import { VercelApiRequest, VercelApiResponse } from '../_shared/whitetrafsa';

export default function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const gw = detectPaymentGateway();
  const needsMerchantId = gw.provider === 'bayadgate' && !gw.merchantId;

  return res.status(200).json({
    configured: gw.configured,
    provider: gw.provider,
    envVarName: gw.envVarName,
    hasMerchantId: Boolean(gw.merchantId),
    mode: gw.mode,
    supportedMethods: getGatewaySupportedMethods(gw.provider),
    message: !gw.configured
      ? 'Walang naka-detect na BayadGate o payment gateway secret key sa server environment yet. Ilagay ang `BayadGate` o `BAYADGATE_SECRET_KEY` (at `BAYADGATE_MERCHANT_ID`) sa Vercel Environment Variables.'
      : needsMerchantId
        ? `Na-detect ang BayadGate secret key (${gw.envVarName}), pero kailangan din ng BAYADGATE_MERCHANT_ID mula sa BayadGate dashboard.`
        : `Payment gateway secret key detected (${gw.provider?.toUpperCase()} • ${gw.mode} mode). Ready to test Cash-In.`,
  });
}
