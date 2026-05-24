function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileCard({ file }) {
  const isVideo = file.mimeType?.startsWith('video/');
  const isImage = file.mimeType?.startsWith('image/');

  // Google Drive direct view URL for thumbnails
  const thumbUrl = `https://drive.google.com/thumbnail?id=${file.id}&sz=w400`;

  return (
    <div className="file-card">
      <a href={file.viewUrl} target="_blank" rel="noopener noreferrer" className="file-thumb-link">
        {isImage && (
          <img src={thumbUrl} alt={file.name} className="file-thumb" loading="lazy" />
        )}
        {isVideo && (
          <div className="file-thumb video-thumb">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
        )}
        {!isImage && !isVideo && (
          <div className="file-thumb generic-thumb">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
        )}
      </a>
      <div className="file-info">
        <span className="file-name" title={file.name}>{file.name}</span>
        <div className="file-meta">
          {formatSize(parseInt(file.size))}
          <a href={file.downloadUrl} download className="download-link" title="Download original">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Download
          </a>
        </div>
      </div>
    </div>
  );
}
