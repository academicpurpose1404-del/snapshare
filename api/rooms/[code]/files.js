import { listRoomFiles } from '../../../lib/drive.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const code = req.query.code.toUpperCase();
    const files = await listRoomFiles(code);
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
