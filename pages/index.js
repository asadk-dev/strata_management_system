import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import Image from 'next/image';
import DbStatus from '../components/DbStatus';

const Home = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const { login, user } = useAuth();
  const router = useRouter();

  // Check if user is already logged in
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      
      if (data.success) {
        login(data.user);
        
        // Use the redirect API to ensure proper redirection
        try {
          const redirectResponse = await fetch('/api/auth/redirect', {
            method: 'GET',
            headers: {
              'x-user-data': JSON.stringify(data.user)
            }
          });
          
          // The redirect API will handle the redirection
          if (redirectResponse.redirected) {
            window.location.href = redirectResponse.url;
            return;
          }
        } catch (redirectError) {
          console.error('Redirect error:', redirectError);
          // Fallback to client-side redirect if the API redirect fails
          router.push('/dashboard');
        }
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="fixed inset-0 z-0">
        <Image
          src="/building.jpg"
          alt="Building"
          layout="fill"
          objectFit="cover"
          quality={100}
        />
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      </div>

      <Head>
        <title>Strata - Building Management</title>
        <meta name="description" content="Manage your apartment building with Strata" />
      </Head>

      <header className="relative z-10 bg-blue-600 bg-opacity-90 text-white p-4 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Strata Building Management</h1>
        <nav>
          <ul className="flex space-x-4">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </nav>
      </header>
      <div className="flex flex-1 relative z-10">
        <main className="flex-1 p-6 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Building Details Section */}
            <section className="text-white">
              <h2 className="text-3xl font-semibold mb-6">Our Building</h2>
              <div className="space-y-4">
                <p className="text-lg">Welcome to our premium residential complex located in the heart of the city.</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>24/7 Security Service</li>
                  <li>Modern Amenities</li>
                  <li>Rooftop Garden</li>
                  <li>Fitness Center</li>
                  <li>Underground Parking</li>
                  <li>Community Events</li>
                </ul>
              </div>
            </section>

            {/* Login Section */}
            <section className="bg-white bg-opacity-90 p-8 rounded-lg shadow-xl backdrop-blur-sm">
              <h2 className="text-2xl font-semibold mb-4 text-center text-gray-800">Login to Your Account</h2>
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
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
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
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const guestUser = {
                        username: 'guest',
                        name: 'Guest User',
                        role: 'guest',
                        email: 'guest@strata.com',
                        phone: 'N/A'
                      };
                      login(guestUser);
                      router.push('/dashboard');
                    }}
                    className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    View as Guest
                  </button>
                </div>
              </form>
            </section>
          </div>
        </main>
      </div>

      <footer className="relative z-10 bg-blue-600 bg-opacity-90 text-white p-4 text-center">
        <p>&copy; 2025 Strata Building Management. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
