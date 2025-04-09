import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { FiFileText, FiTool, FiDollarSign, FiMessageSquare, FiLogOut, FiHome, FiUsers } from 'react-icons/fi';

const Dashboard = () => {
  const { user, logout } = useAuth();

  const getActionBoxes = () => {
    const boxes = [
      {
        title: 'Documents',
        icon: <FiFileText className="text-4xl text-blue-500" />,
        href: '/documents',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson']
      },
      {
        title: 'Maintenance',
        icon: <FiTool className="text-4xl text-blue-500" />,
        href: '/maintenance',
        roles: ['admin', 'secretary', 'user']
      },
      {
        title: 'Forum',
        icon: <FiMessageSquare className="text-4xl text-blue-500" />,
        href: '/forum',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson']
      },
      {
        title: 'Strata Roll',
        icon: <FiUsers className="text-4xl text-blue-500" />,
        href: '/strata-roll',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson']
      }
    ];

    if (user?.role !== 'secretary') {
      boxes.push({
        title: 'Finance',
        icon: <FiDollarSign className="text-4xl text-blue-500" />,
        href: '/finance',
        roles: ['admin', 'user', 'treasurer', 'committee_member', 'chairperson']
      });
    }

    if (user?.role === 'user') {
      boxes.push({
        title: 'My Units',
        icon: <FiHome className="text-4xl text-blue-500" />,
        href: '/my-units',
        roles: ['user']
      });
    }

    if (user?.role === 'admin') {
      boxes.push(
        {
          title: 'User Management',
          icon: <FiUsers className="text-4xl text-blue-500" />,
          href: '/admin/users',
          roles: ['admin']
        },
        {
          title: 'Unit Management',
          icon: <FiHome className="text-4xl text-blue-500" />,
          href: '/unit-management',
          roles: ['admin']
        }
      );
    }

    if (user?.role === 'secretary') {
      boxes.push({
        title: 'Unit Management',
        icon: <FiHome className="text-4xl text-blue-500" />,
        href: '/unit-management',
        roles: ['secretary']
      });
    }

    return boxes.filter(box => box.roles.includes(user?.role));
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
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
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center"
          >
            <FiLogOut className="mr-2" /> Logout
          </button>
        </header>

        <main className="p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">Welcome, {user?.name || 'User'}</h2>
            <p className="text-gray-600">Role: {user?.role || 'user'}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {getActionBoxes().map((box, index) => (
              <Link key={index} href={box.href}>
                <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex flex-col items-center text-center">
                    {box.icon}
                    <h3 className="mt-4 text-lg font-semibold text-gray-800">{box.title}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
};

export default Dashboard;
