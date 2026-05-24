import { roomExists } from '../../../lib/drive.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const code = req.query.code.toUpperCase();
    const exists = await roomExists(code);
    if (!exists) return res.status(404).json({ error: 'Room not found' });
    res.json({ code, exists: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
