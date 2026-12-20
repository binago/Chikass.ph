import { handleAdminDeleteUser } from '../../_lib/handlers.ts';
import type { ReqLike, ResLike } from '../../_lib/userStore.ts';

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'DELETE') {
    res.setHeader('Allow', 'DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  return handleAdminDeleteUser(req, res);
}
