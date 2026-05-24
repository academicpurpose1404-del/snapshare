# SnapShare — Setup Guide

## 1. Google Drive Service Account

1. Go to https://console.cloud.google.com/
2. Create a new project (or pick an existing one)
3. Enable the **Google Drive API**:
   - APIs & Services → Library → search "Google Drive API" → Enable
4. Create a service account:
   - APIs & Services → Credentials → Create Credentials → Service Account
   - Give it any name, click Done
5. Create a JSON key:
   - Click the service account → Keys tab → Add Key → Create new key → JSON
   - Download the file → rename it to `service-account.json`
   - Copy it into the `server/` folder
6. Create a folder in Google Drive:
   - Create a folder called "SnapShare" (or anything)
   - Right-click → Share → paste the service account email (from the JSON file, `client_email` field) → give it **Editor** access
   - Open the folder in your browser — copy the folder ID from the URL:
     `https://drive.google.com/drive/folders/THIS_IS_THE_ID`

## 2. Configure the server

Create `server/.env`:
```
PORT=3001
GOOGLE_SERVICE_ACCOUNT_JSON=./service-account.json
GOOGLE_DRIVE_FOLDER_ID=paste_the_folder_id_here
```

## 3. Run the app

Open two terminals:

**Terminal 1 — backend:**
```
cd server
node index.js
```

**Terminal 2 — frontend:**
```
cd client
npm run dev
```

Then open http://localhost:5173 in your browser.

## How it works

- **Sender** clicks "Create a new room" → gets a 6-character code
- Share the code with the receiver (text, WhatsApp, anything)
- **Receiver** enters the code → joins the same room
- Sender uploads photos/videos via drag & drop
- Files appear on receiver's screen **automatically in real time**
- All files are stored on Google Drive at **original quality** (zero compression)
- Both sides can download originals anytime

## File size limits

Default limit is 500 MB per file. Increase in `server/index.js` if needed.
