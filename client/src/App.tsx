import { useEffect, useState } from 'react';
import { Outlet } from '@tanstack/react-router';
import { SocketProvider } from './context/SocketProvider';

function App() {
  const [message, setMessage] = useState('Loading server response...');

  useEffect(() => {
    fetch('http://localhost:4000/api/health')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('Could not connect to server.'));
  }, []);

  return (
    <SocketProvider>
    <main>
      {/* <h1>Hello World</h1>
      <p>{message}</p> */}
      <Outlet/>
    </main>
    </SocketProvider>
  );
}

export default App;
