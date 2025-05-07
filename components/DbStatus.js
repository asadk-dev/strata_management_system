import { useState, useEffect } from 'react';

export default function DbStatus() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkDb = async () => {
      try {
        const res = await fetch('/api/db-test');
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setStatus(data);
      } catch (err) {
        setError(err.message);
        console.error('Database check error:', err);
      }
    };

    checkDb();
  }, []);

  if (error) {
    return (
      <div className="text-red-500 text-sm mt-2">
        Database Error: {error}
        <button 
          onClick={() => window.location.reload()} 
          className="ml-2 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!status) return <div className="text-sm mt-2">Checking database...</div>;

  return (
    <div className="text-sm mt-2">
      <p>Database Status: {status.status}</p>
      <p>Collections: {status.collections?.join(', ')}</p>
      <p>Users: {status.usersCount}</p>
    </div>
  );
}