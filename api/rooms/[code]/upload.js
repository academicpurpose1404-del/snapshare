import { getUploadUrl } from '../../../lib/drive.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const code = req.query.code.toUpperCase();
    const { fileName, mimeType, fileSize } = req.body;
    if (!fileName || !mimeType) return res.status(400).json({ error: 'fileName and mimeType required' });

    const { uploadUrl, token } = await getUploadUrl(code, fileName, mimeType, fileSize || 0);
    res.json({ uploadUrl, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
