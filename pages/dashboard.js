import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { FiFileText, FiTool, FiDollarSign, FiMessageSquare, FiLogOut, FiHome, FiUsers } from 'react-icons/fi';

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Head>
          <title>Dashboard - Strata</title>
          <meta name="description" content="Strata Building Management Dashboard" />
        </Head>

        <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            {user?.role === 'admin' && (
              <span className="bg-yellow-500 text-white px-2 py-1 rounded text-sm">
                Admin
              </span>
            )}
          </div>
          <nav>
            <ul className="flex space-x-4 items-center">
              {user?.role === 'admin' && (
                <li>
                  <Link href="/admin/users">
                    <span className="hover:text-blue-200">User Management</span>
                  </Link>
                </li>
              )}
              <li>
                <button
                  onClick={logout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center"
                >
                  <FiLogOut className="mr-2" /> Logout
                </button>
              </li>
            </ul>
          </nav>
        </header>

        <div className="flex flex-1">
          <aside className="bg-white shadow-lg w-64 p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Welcome,</h2>
              <p className="text-gray-600">{user?.name || 'User'}</p>
              <p className="text-sm text-gray-500 mt-1">Role: {user?.role || 'user'}</p>
            </div>

            <nav>
              <h2 className="text-lg font-semibold mb-4">Navigation</h2>
              <ul className="space-y-3">
                <li>
                  <Link href="/documents">
                    <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                      <FiFileText />
                      <span>Documents</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/maintenance">
                    <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                      <FiTool />
                      <span>Maintenance</span>
                    </span>
                  </Link>
                </li>
                {user?.role !== 'secretary' && (
                  <li>
                    <Link href="/finance">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiDollarSign />
                        <span>Finance</span>
                      </span>
                    </Link>
                  </li>
                )}
                {user?.role === 'user' && (
                  <li>
                    <Link href="/my-units">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiHome />
                        <span>My Units</span>
                      </span>
                    </Link>
                  </li>
                )}
                <li>
                  <Link href="/forum">
                    <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                      <FiMessageSquare />
                      <span>Forum</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href="/strata-roll">
                    <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                      <FiUsers />
                      <span>Strata Roll</span>
                    </span>
                  </Link>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <Link href="/admin/users">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiUsers />
                        <span>User Management</span>
                      </span>
                    </Link>
                  </li>
                )}
                {(user?.role === 'admin' || user?.role === 'secretary') && (
                  <li>
                    <Link href="/unit-management">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiHome />
                        <span>Unit Management</span>
                      </span>
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          </aside>

          <main className="flex-1 p-6">
            {/* Main content area is now empty */}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Dashboard;
