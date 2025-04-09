import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { FiUsers, FiFileText, FiTool, FiDollarSign, FiMessageSquare, FiLogOut, FiHome } from 'react-icons/fi';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingMaintenance: 0,
    unreadMessages: 0,
    upcomingPayments: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/dashboard');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">{error}</div>
      </div>
    );
  }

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
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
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
                {(user?.role === 'admin' || user?.role === 'secretary') && (
                  <li>
                    <Link href="/maintenance">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiTool />
                        <span>Maintenance</span>
                        {stats.pendingMaintenance > 0 && (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                            {stats.pendingMaintenance}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                )}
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
                      {stats.unreadMessages > 0 && (
                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                          {stats.unreadMessages}
                        </span>
                      )}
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
                  <>
                  <li>
                    <Link href="/admin/users">
                      <span className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                        <FiUsers />
                        <span>User Management</span>
                      </span>
                    </Link>
                  </li>
                  </>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* Stats Cards */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Total Users</p>
                    <h3 className="text-2xl font-bold">{stats.totalUsers}</h3>
                  </div>
                  <FiUsers className="text-blue-500 text-2xl" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Pending Maintenance</p>
                    <h3 className="text-2xl font-bold">{stats.pendingMaintenance}</h3>
                  </div>
                  <FiTool className="text-yellow-500 text-2xl" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Unread Messages</p>
                    <h3 className="text-2xl font-bold">{stats.unreadMessages}</h3>
                  </div>
                  <FiMessageSquare className="text-green-500 text-2xl" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500">Upcoming Payments</p>
                    <h3 className="text-2xl font-bold">{stats.upcomingPayments}</h3>
                  </div>
                  <FiDollarSign className="text-red-500 text-2xl" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  {stats.recentActivity ? (
                    stats.recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b">
                        <div>
                          <p className="font-medium">{activity.title}</p>
                          <p className="text-sm text-gray-500">{activity.description}</p>
                        </div>
                        <span className="text-sm text-gray-500">{activity.time}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No recent activity</p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button className="p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-colors">
                    <FiFileText className="text-2xl text-blue-500 mb-2" />
                    <span className="text-sm font-medium">Upload Document</span>
                  </button>
                  <button className="p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-colors">
                    <FiTool className="text-2xl text-blue-500 mb-2" />
                    <span className="text-sm font-medium">New Maintenance Request</span>
                  </button>
                  <button className="p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-colors">
                    <FiDollarSign className="text-2xl text-blue-500 mb-2" />
                    <span className="text-sm font-medium">Make Payment</span>
                  </button>
                  <button className="p-4 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-colors">
                    <FiMessageSquare className="text-2xl text-blue-500 mb-2" />
                    <span className="text-sm font-medium">New Forum Post</span>
                  </button>
                </div>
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
