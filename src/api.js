const BASE = '/api';

export const createRoom = () =>
  fetch(`${BASE}/rooms`, { method: 'POST' }).then(r => r.json());

export const joinRoom = (code) =>
  fetch(`${BASE}/rooms/${code}`).then(r => {
    if (!r.ok) throw new Error('Room not found');
    return r.json();
  });

export const getRoomFiles = (code) =>
  fetch(`${BASE}/rooms/${code}/files`).then(r => r.json()).then(d => d.files);

export async function uploadFile(code, file, onProgress) {
  const initRes = await fetch(`${BASE}/rooms/${code}/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
    }),
  });
  if (!initRes.ok) throw new Error('Failed to initiate upload');
  const { uploadUrl, token } = await initRes.json();

  const xhr = new XMLHttpRequest();
  const driveFile = await new Promise((resolve, reject) => {
    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText));
      else reject(new Error(`Upload failed: ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('Upload network error'));
    xhr.send(file);
  });

  const completeRes = await fetch(`${BASE}/rooms/${code}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId: driveFile.id }),
  });
  return completeRes.json();
}
