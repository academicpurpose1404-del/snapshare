import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Room from './pages/Room';
import './App.css';

function getRoomFromUrl() {
  const match = window.location.pathname.match(/^\/room\/([A-Za-z0-9]{6})$/);
  return match ? match[1].toUpperCase() : null;
}

export default function App() {
  const [roomCode, setRoomCode] = useState(getRoomFromUrl);

  function enterRoom(code) {
    window.history.pushState(null, '', `/room/${code}`);
    setRoomCode(code);
  }

  function leaveRoom() {
    window.history.pushState(null, '', '/');
    setRoomCode(null);
  }

  useEffect(() => {
    const onPop = () => setRoomCode(getRoomFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return roomCode
    ? <Room code={roomCode} onLeave={leaveRoom} />
    : <Home onEnterRoom={enterRoom} />;
}
