import crypto from 'crypto';
import { bayadgateSign, detectPaymentGateway } from '../_shared/payments';
import { VercelApiRequest, VercelApiResponse } from '../_shared/whitetrafsa';

export default function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method not allowed');
  }

  const gw = detectPaymentGateway();
  if (!gw.configured || !gw.secretKey) {
    return res.status(503).send('Gateway not configured');
  }

  const rawBody = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawBody)) {
    if (v !== undefined && v !== null) {
      fields[k] = String(v);
    }
  }

  const incomingSign = (fields.sign || '').trim().toLowerCase();
  const expectedSign = bayadgateSign(fields, gw.secretKey).toLowerCase();
  if (
    !incomingSign ||
    incomingSign.length !== expectedSign.length ||
    !crypto.timingSafeEqual(Buffer.from(incomingSign), Buffer.from(expectedSign))
  ) {
    return res.status(403).send('Invalid signature');
  }

  return res.status(200).send('OK');
}
