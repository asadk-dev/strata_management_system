import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col">
        <Head>
          <title>Dashboard - Strata</title>
          <meta name="description" content="Strata Building Management Dashboard" />
        </Head>

        <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <nav>
            <ul className="flex space-x-4 items-center">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li>
                <button 
                  onClick={logout}
                  className="bg-red-500 px-4 py-2 rounded hover:bg-red-600"
                >
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        </header>

        <div className="flex flex-1">
          <aside className="bg-gray-200 w-64 p-4">
            <h2 className="text-xl font-semibold mb-4">Quick Links</h2>
            <ul className="space-y-2">
              <li><Link href="/documents" className="hover:text-blue-600">Document Storage</Link></li>
              <li><Link href="/strata-roll" className="hover:text-blue-600">Strata Roll</Link></li>
              <li><Link href="/levy-notices" className="hover:text-blue-600">Levy Notices</Link></li>
              <li><Link href="/budget" className="hover:text-blue-600">Budget Management</Link></li>
              <li><Link href="/maintenance" className="hover:text-blue-600">Maintenance Requests</Link></li>
              <li><Link href="/forum" className="hover:text-blue-600">Forum</Link></li>
            </ul>
          </aside>

          <main className="flex-1 p-6">
            <section className="mb-6">
              <h2 className="text-2xl font-semibold mb-4">Welcome, {user?.name || 'User'}!</h2>
              <p>Access all your building management features from this dashboard.</p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Quick access cards */}
              <div className="p-4 bg-white rounded-lg shadow">
                <h3 className="font-semibold mb-2">Recent Documents</h3>
                <p>Access your recently viewed documents</p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow">
                <h3 className="font-semibold mb-2">Maintenance Updates</h3>
                <p>View latest maintenance request status</p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow">
                <h3 className="font-semibold mb-2">Upcoming Payments</h3>
                <p>Check your upcoming levy payments</p>
              </div>
            </div>
          </main>
        </div>

        <footer className="bg-blue-600 text-white p-4 text-center">
          <p>&copy; 2025 Strata Building Management. All rights reserved.</p>
        </footer>
      </div>
    </ProtectedRoute>
  );
};

export default Dashboard;
