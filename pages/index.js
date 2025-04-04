import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';

const Home = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    // This is a simple mock authentication
    // In a real application, you would validate against a backend
    if (credentials.username && credentials.password) {
      login({
        name: credentials.username,
        // Add other user data as needed
      });
      router.push('/dashboard');
    } else {
      setError('Please fill in all fields');
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Head>
        <title>Strata - Building Management</title>
        <meta name="description" content="Manage your apartment building with Strata" />
      </Head>

      <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Strata Building Management</h1>
        <nav>
          <ul className="flex space-x-4">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </nav>
      </header>
      <div className="flex flex-1">
        <main className="flex-1 p-6 max-w-4xl mx-auto">
          <section className="mb-6 text-center">
            <h2 className="text-3xl font-semibold mb-4">Welcome to Strata Building Management</h2>
            <p className="text-gray-600">Your one-stop solution for managing your apartment building.</p>
          </section>

          <section className="mb-6 bg-white p-8 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-center">Login</h2>
            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username:</label>
                <input 
                  type="text" 
                  id="username" 
                  name="username" 
                  value={credentials.username}
                  onChange={handleChange}
                  required 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password:</label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  value={credentials.password}
                  onChange={handleChange}
                  required 
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Login
              </button>
            </form>
          </section>
        </main>
      </div>

      <footer className="bg-blue-600 text-white p-4 text-center">
        <p>&copy; 2025 Start Building Management. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
