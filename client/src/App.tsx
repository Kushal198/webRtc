import { useEffect, useState } from 'react';

function App() {
  const [message, setMessage] = useState('Loading server response...');

  useEffect(() => {
    fetch('http://localhost:4000/api/health')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('Could not connect to server.'));
  }, []);

  return (
    <main>
      <h1>React + Express Monolith Template</h1>
      <p>{message}</p>
    </main>
  );
}

export default App;
