import { google } from 'googleapis';
import { Readable } from 'stream';

let drive;

function getDrive() {
  if (drive) return drive;
  const creds = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });
  drive = google.drive({ version: 'v3', auth });
  return drive;
}

export async function ensureRoomFolder(roomCode) {
  const d = getDrive();
  const parentId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  const res = await d.files.list({
    q: `name='${roomCode}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
    fields: 'files(id)',
  });
  if (res.data.files.length > 0) return res.data.files[0].id;
  const folder = await d.files.create({
    requestBody: { name: roomCode, mimeType: 'application/vnd.google-apps.folder', parents: [parentId] },
    fields: 'id',
  });
  return folder.data.id;
}

export async function roomExists(roomCode) {
  const d = getDrive();
  const parentId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  const res = await d.files.list({
    q: `name='${roomCode}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
    fields: 'files(id)',
  });
  return res.data.files.length > 0;
}

export async function listRoomFiles(roomCode) {
  const d = getDrive();
  const parentId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  const folderRes = await d.files.list({
    q: `name='${roomCode}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
    fields: 'files(id)',
  });
  if (folderRes.data.files.length === 0) return [];
  const folderId = folderRes.data.files[0].id;
  const filesRes = await d.files.list({
    q: `'${folderId}' in parents and trashed=false`,
    fields: 'files(id, name, mimeType, size, createdTime, webContentLink, webViewLink)',
    orderBy: 'createdTime',
  });
  return filesRes.data.files;
}

export async function getUploadUrl(roomCode, fileName, mimeType, fileSize) {
  const folderId = await ensureRoomFolder(roomCode);
  const creds = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });
  const token = await auth.getAccessToken();

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(fileSize),
    },
    body: JSON.stringify({ name: fileName, parents: [folderId] }),
  });

  const uploadUrl = res.headers.get('location');
  return { uploadUrl, token };
}

export async function finalizeUpload(fileId) {
  const d = getDrive();
  await d.permissions.create({
    fileId,
    requestBody: { role: 'reader', type: 'anyone' },
  });
  const res = await d.files.get({
    fileId,
    fields: 'id, name, mimeType, size, createdTime, webContentLink, webViewLink',
  });
  return res.data;
}
