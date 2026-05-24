import { useEffect, useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { getRoomFiles, uploadFile } from '../api';
import FileCard from '../components/FileCard';

export default function Room({ code, onLeave }) {
  const [files, setFiles] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [copied, setCopied] = useState(false);
  const [driveError, setDriveError] = useState('');
  const pollRef = useRef();

  useEffect(() => {
    getRoomFiles(code)
      .then(setFiles)
      .catch(err => setDriveError(err.message));

    pollRef.current = setInterval(() => {
      getRoomFiles(code).then(setFiles).catch(() => {});
    }, 3000);

    return () => clearInterval(pollRef.current);
  }, [code]);

  const onDrop = useCallback(async (accepted) => {
    for (const file of accepted) {
      const id = Math.random().toString(36).slice(2);
      setUploads(prev => [...prev, { id, name: file.name, progress: 0 }]);
      try {
        await uploadFile(code, file, (progress) => {
          setUploads(prev => prev.map(u => u.id === id ? { ...u, progress } : u));
        });
        const latest = await getRoomFiles(code);
        setFiles(latest);
      } catch (err) {
        setDriveError(err.message || 'Upload failed');
      } finally {
        setUploads(prev => prev.filter(u => u.id !== id));
      }
    }
  }, [code]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: true,
  });

  const shareLink = `${window.location.origin}/room/${code}`;

  function copyLink() {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="room">
      <header className="room-header">
        <div className="room-code-row">
          <span className="label">Room</span>
          <button className="code-badge" onClick={copyLink} title="Click to copy link">
            {code}
            <span className="copy-hint">{copied ? 'Copied!' : 'Copy link'}</span>
          </button>
        </div>
        <button className="btn btn-ghost" onClick={onLeave}>Leave room</button>
      </header>

      <div className="share-bar">
        <span className="share-label">Share this link:</span>
        <code className="share-link" onClick={copyLink}>{shareLink}</code>
      </div>

      {driveError && (
        <div className="error-banner">
          Google Drive error: {driveError}
        </div>
      )}

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="dropzone-inner">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          <p>{isDragActive ? 'Drop to upload' : 'Drag & drop photos or videos here'}</p>
          <span className="dropzone-sub">or click to browse — original quality, no compression</span>
        </div>
      </div>

      {uploads.length > 0 && (
        <div className="upload-list">
          {uploads.map(u => (
            <div key={u.id} className="upload-item">
              <span className="upload-name">{u.name}</span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${u.progress}%` }} />
              </div>
              <span className="upload-pct">{u.progress}%</span>
            </div>
          ))}
        </div>
      )}

      <div className="file-grid">
        {files.length === 0 && uploads.length === 0 && (
          <p className="empty">No files yet. Upload something above.</p>
        )}
        {files.map(f => <FileCard key={f.id} file={f} />)}
      </div>
    </div>
  );
}
