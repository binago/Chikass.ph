import {
  handleAdminDeleteUser,
  handleAdminListUsers,
  handleAdminUserStatus,
  handleGetObmSwitch,
  handleLoginUser,
  handleMigrateLocalUsers,
  handlePostObmSwitch,
  handlePresenceHeartbeat,
  handlePresenceOffline,
  handleRegisterUser,
  handleSyncUser,
} from './_lib/handlers.js';
import { firstStr, type ReqLike, type ResLike } from './_lib/userStore.js';

interface RouterReq extends ReqLike {
  url?: string;
}

function resolveRouteSegments(req: RouterReq): string[] {
  const fromQuery = firstStr(req.query?.route).trim();
  if (fromQuery) {
    return fromQuery.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  }
  const rawUrl = typeof req.url === 'string' ? req.url : '';
  if (rawUrl) {
    try {
      const pathname = new URL(rawUrl, 'https://localhost').pathname;
      const cleaned = pathname.replace(/^\/api\/?/, '').replace(/^\/+|\/+$/g, '');
      if (cleaned && cleaned !== 'router') {
        return cleaned.split('/').filter(Boolean);
      }
    } catch {}
  }
  return [];
}

export default async function handler(req: RouterReq, res: ResLike) {
  const method = (req.method || 'GET').toUpperCase();
  const segments = resolveRouteSegments(req);
  const pathKey = segments.join('/');

  if (pathKey === 'obm-switch') {
    if (method === 'GET') return handleGetObmSwitch(req, res);
    if (method === 'POST') return handlePostObmSwitch(req, res);
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (pathKey === 'users/register') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleRegisterUser(req, res);
  }

  if (pathKey === 'users/login') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleLoginUser(req, res);
  }

  if (pathKey === 'users/sync') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleSyncUser(req, res);
  }

  if (pathKey === 'users/migrate-local') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleMigrateLocalUsers(req, res);
  }

  if (pathKey === 'presence/heartbeat') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handlePresenceHeartbeat(req, res);
  }

  if (pathKey === 'presence/offline') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handlePresenceOffline(req, res);
  }

  if (pathKey === 'admin/users') {
    if (method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleAdminListUsers(req, res);
  }

  const safeDecode = (val: string) => {
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  };

  if (segments[0] === 'admin' && segments[1] === 'users' && segments.length === 3) {
    if (method !== 'DELETE') {
      res.setHeader('Allow', 'DELETE');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleAdminDeleteUser(req, res, safeDecode(segments[2]));
  }

  if (segments[0] === 'admin' && segments[1] === 'users' && segments.length === 4 && segments[3] === 'status') {
    if (method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }
    return handleAdminUserStatus(req, res, safeDecode(segments[2]));
  }

  return res.status(404).json({ error: 'API route not found' });
}
