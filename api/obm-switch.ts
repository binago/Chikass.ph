import { handleGetObmSwitch, handlePostObmSwitch } from './_lib/handlers.ts';
import type { ReqLike, ResLike } from './_lib/userStore.ts';

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method === 'GET') {
    return handleGetObmSwitch(req, res);
  }
  if (req.method === 'POST') {
    return handlePostObmSwitch(req, res);
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
