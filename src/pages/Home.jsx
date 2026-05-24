import { useState } from 'react';
import { createRoom, joinRoom } from '../api';

export default function Home({ onEnterRoom }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    setError('');
    try {
      const { code } = await createRoom();
      onEnterRoom(code);
    } catch {
      setError('Could not create room. Is the server running?');
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin(e) {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      await joinRoom(trimmed);
      onEnterRoom(trimmed);
    } catch {
      setError('Room not found. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="home">
      <div className="home-card">
        <h1 className="home-title">SnapShare</h1>
        <p className="home-subtitle">Send photos &amp; videos — original quality, no account needed.</p>

        <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
          {loading ? 'Creating…' : 'Create a new room'}
        </button>

        <div className="divider"><span>or join existing</span></div>

        <form className="join-form" onSubmit={handleJoin}>
          <input
            className="code-input"
            placeholder="Enter room code"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            spellCheck={false}
          />
          <button className="btn btn-secondary" type="submit" disabled={loading || !code.trim()}>
            Join
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
