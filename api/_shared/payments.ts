import crypto from 'crypto';
import { firstQueryString, VercelApiRequest } from './whitetrafsa';

export type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

export interface DetectedGatewayConfig {
  configured: boolean;
  provider: GatewayProvider | null;
  envVarName: string | null;
  secretKey: string | null;
  merchantId: string | null;
  mode: 'test' | 'live' | 'unknown';
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY',
  'BAYADGATE_SECRET',
  'BAYADGATE_KEY',
  'BAYADGATE_API_KEY',
  'BayadGate',
  'BAYADGATE',
  'PAYMONGO_SECRET_KEY',
  'PAYMONGO_SECRET',
  'PAYMONGO_KEY',
  'XENDIT_SECRET_KEY',
  'XENDIT_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_KEY',
  'MAYA_SECRET_KEY',
  'MAYA_KEY',
  'PAYREX_SECRET_KEY',
  'PAYREX_KEY',
  'PAYMENT_GATEWAY_SECRET_KEY',
  'PAYMENT_SECRET_KEY',
  'GATEWAY_SECRET_KEY',
  'GCASH_SECRET_KEY',
  'GCASH_SECRET',
  'GCASH_KEY',
  'PAYMENT_KEY',
  'SECRET_KEY',
] as const;

const KNOWN_MERCHANT_ID_ENV_VARS = [
  'BAYADGATE_MERCHANT_ID',
  'BAYADGATE_MID',
  'MERCHANT_ID',
  'MID',
] as const;

const NON_PAYMENT_ENV_EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

function isPaymentSecretPrefix(val: string): boolean {
  return (
    val.startsWith('sk_live_') ||
    val.startsWith('sk_test_') ||
    val.startsWith('rk_live_') ||
    val.startsWith('rk_test_') ||
    val.startsWith('xnd_development_') ||
    val.startsWith('xnd_production_') ||
    val.startsWith('sk-')
  );
}

export function detectPaymentGateway(): DetectedGatewayConfig {
  let matchedEnvName: string | null = null;
  let matchedKey: string | null = null;

  for (const keyName of KNOWN_GATEWAY_ENV_VARS) {
    const val = process.env[keyName]?.trim();
    if (val) {
      matchedEnvName = keyName;
      matchedKey = val;
      break;
    }
  }

  if (!matchedKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (NON_PAYMENT_ENV_EXCLUSIONS.test(k)) continue;
      if (typeof v === 'string') {
        const trimmed = v.trim();
        if (trimmed.length > 8 && isPaymentSecretPrefix(trimmed)) {
          matchedEnvName = k;
          matchedKey = trimmed;
          break;
        }
      }
    }
  }

  if (!matchedKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (NON_PAYMENT_ENV_EXCLUSIONS.test(k)) continue;
      if (
        /(BAYADGATE|PAYMONGO|XENDIT|STRIPE|MAYA|PAYREX|PAYMENT|GATEWAY|GCASH|CHECKOUT|SECRET)/i.test(k) &&
        typeof v === 'string' &&
        v.trim().length > 8
      ) {
        matchedEnvName = k;
        matchedKey = v.trim();
        break;
      }
    }
  }

  if (!matchedKey || !matchedEnvName) {
    return { configured: false, provider: null, envVarName: null, secretKey: null, merchantId: null, mode: 'unknown' };
  }

  let merchantId: string | null = null;
  for (const midVar of KNOWN_MERCHANT_ID_ENV_VARS) {
    const val = process.env[midVar]?.trim();
    if (val) {
      merchantId = val;
      break;
    }
  }

  const explicitProvider = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase();
  let provider: GatewayProvider = 'paymongo';

  if (
    explicitProvider === 'bayadgate' ||
    explicitProvider === 'paymongo' ||
    explicitProvider === 'xendit' ||
    explicitProvider === 'stripe' ||
    explicitProvider === 'maya' ||
    explicitProvider === 'payrex'
  ) {
    provider = explicitProvider;
  } else if (/bayadgate/i.test(matchedEnvName)) {
    provider = 'bayadgate';
  } else if (/xendit/i.test(matchedEnvName) || matchedKey.startsWith('xnd_')) {
    provider = 'xendit';
  } else if (/maya/i.test(matchedEnvName) || matchedKey.startsWith('sk-')) {
    provider = 'maya';
  } else if (/payrex/i.test(matchedEnvName)) {
    provider = 'payrex';
  } else if (
    /stripe/i.test(matchedEnvName) ||
    matchedKey.startsWith('sk_test_51') ||
    matchedKey.startsWith('sk_live_51') ||
    matchedKey.startsWith('rk_test_') ||
    matchedKey.startsWith('rk_live_')
  ) {
    provider = 'stripe';
  } else {
    provider = 'paymongo';
  }

  let mode: 'test' | 'live' | 'unknown' = 'unknown';
  if (/test|sandbox|development/i.test(matchedKey) || matchedKey.startsWith('xnd_development_')) {
    mode = 'test';
  } else if (/live|production/i.test(matchedKey) || matchedKey.startsWith('xnd_production_')) {
    mode = 'live';
  }

  return {
    configured: true,
    provider,
    envVarName: matchedEnvName,
    secretKey: matchedKey,
    merchantId,
    mode,
  };
}

export function bayadgateSign(fields: Record<string, string>, secret: string): string {
  const sortedKeys = Object.keys(fields)
    .filter((k) => k !== 'sign' && fields[k] !== '' && fields[k] !== undefined && fields[k] !== null)
    .sort();
  const chain = sortedKeys.map((k) => `${k}=${fields[k]}`).join('&');
  return crypto.createHash('md5').update(`${chain}&key=${secret}`).digest('hex');
}

export function getGatewaySupportedMethods(provider: GatewayProvider | null): string[] {
  if (provider === 'bayadgate') return ['gcash', 'maya', 'gotyme', 'qrph', 'bank_transfer'];
  if (provider === 'paymongo') return ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'];
  if (provider === 'xendit') return ['GCASH', 'PAYMAYA', 'GRABPAY', 'QRPH'];
  if (provider === 'payrex') return ['gcash', 'maya', 'qrph', 'card'];
  if (provider === 'maya') return ['maya', 'card', 'qrph'];
  if (provider === 'stripe') return ['card'];
  return [];
}

export function resolveSafeReturnOrigin(req: VercelApiRequest, candidateUrl: unknown): string {
  const hostHeader = (
    firstQueryString(req.headers['x-forwarded-host']) ||
    firstQueryString(req.headers.host) ||
    'localhost:3000'
  )
    .split(',')[0]
    .trim();
  const protoHeader = (firstQueryString(req.headers['x-forwarded-proto']) || 'https').split(',')[0].trim();
  const safeProtocol = protoHeader === 'http' ? 'http' : 'https';
  const fallbackOrigin = `${safeProtocol}://${hostHeader}`;

  if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
    return fallbackOrigin;
  }
  try {
    const parsed = new URL(candidateUrl.trim());
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.host === hostHeader) {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Ignore malformed returnUrl
  }
  return fallbackOrigin;
}

export function basicAuthHeader(secretKey: string): string {
  return `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;
}
