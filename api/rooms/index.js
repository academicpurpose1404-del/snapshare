import { ensureRoomFolder } from '../../lib/drive.js';

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const code = generateCode();
    await ensureRoomFolder(code);
    res.json({ code });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
