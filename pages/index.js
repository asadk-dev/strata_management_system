import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const Home = () => {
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
        <aside className="bg-gray-200 w-64 p-4">
          <h2 className="text-xl font-semibold mb-4">Quick Links</h2>
          <ul className="space-y-2">
            <li><Link href="/documents">Document Storage</Link></li>
            <li><Link href="/strata-roll">Strata Roll</Link></li>
            <li><Link href="/levy-notices">Levy Notices</Link></li>
            <li><Link href="/budget">Budget Management</Link></li>
            <li><Link href="/maintenance">Maintenance Requests</Link></li>
            <li><Link href="/forum">Forum</Link></li>
          </ul>
        </aside>

        <main className="flex-1 p-6">
          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Welcome to Strata Building Management</h2>
            <p>Your one-stop solution for managing your apartment building.</p>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Login</h2>
            <form className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username:</label>
                <input type="text" id="username" name="username" required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password:</label>
                <input type="password" id="password" name="password" required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded-md">Login</button>
            </form>
          </section>

          <section className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">About the Building</h2>
            <p>Welcome to our building! Here you can find general information about the building, its amenities, and more.</p>
            <ul className="list-disc pl-5 mt-2">
              <li>Address: 123 Main Street, City, Country</li>
              <li>Number of Units: 50</li>
              <li>Amenities: Pool, Gym, Community Hall</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Building Image</h2>
            <img src="/building.jpg" alt="Building Image" className="w-full h-auto rounded-md shadow-md" />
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
