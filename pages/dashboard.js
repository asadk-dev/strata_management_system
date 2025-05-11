import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { FiFileText, FiTool, FiDollarSign, FiMessageSquare, FiLogOut, FiHome, FiUsers, FiClock, FiCalendar, FiCalendar as FiMeeting, FiDollarSign as FiBudget, FiBook } from 'react-icons/fi';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [meetingCountdown, setMeetingCountdown] = useState('');
  const [budgetOverview, setBudgetOverview] = useState('');
  const [buildingRules, setBuildingRules] = useState('');

  useEffect(() => {
    // Fetch greeting
    const fetchGreeting = async () => {
      try {
        const response = await fetch('/api/edge/greeting');
        if (response.ok) {
          const text = await response.text();
          setGreeting(text);
        }
      } catch (error) {
        console.error('Error fetching greeting:', error);
      }
    };

    // Fetch time
    const fetchTime = async () => {
      try {
        const response = await fetch('/api/edge/time');
        if (response.ok) {
          const text = await response.text();
          setCurrentTime(text);
        }
      } catch (error) {
        console.error('Error fetching time:', error);
      }
    };

    // Fetch date
    const fetchDate = async () => {
      try {
        const response = await fetch('/api/edge/date');
        if (response.ok) {
          const text = await response.text();
          setCurrentDate(text);
        }
      } catch (error) {
        console.error('Error fetching date:', error);
      }
    };

    // Fetch meeting countdown
    const fetchMeetingCountdown = async () => {
      try {
        const response = await fetch('/api/edge/meeting-countdown');
        if (response.ok) {
          const text = await response.text();
          setMeetingCountdown(text);
        }
      } catch (error) {
        console.error('Error fetching meeting countdown:', error);
      }
    };

    // Fetch budget overview
    const fetchBudgetOverview = async () => {
      try {
        const response = await fetch('/api/edge/treasurer-budget');
        if (response.ok) {
          const text = await response.text();
          setBudgetOverview(text);
        }
      } catch (error) {
        console.error('Error fetching budget overview:', error);
      }
    };

    // Fetch building rules
    const fetchBuildingRules = async () => {
      try {
        const response = await fetch('/api/edge/building-rules');
        if (response.ok) {
          const text = await response.text();
          setBuildingRules(text);
        }
      } catch (error) {
        console.error('Error fetching building rules:', error);
      }
    };

    // Initial fetch
    fetchGreeting();
    fetchTime();
    fetchDate();
    fetchMeetingCountdown();
    fetchBudgetOverview();
    fetchBuildingRules();

    // Set up intervals
    const greetingInterval = setInterval(fetchGreeting, 60000); // Update greeting every minute
    const timeInterval = setInterval(fetchTime, 1000); // Update time every second
    const dateInterval = setInterval(fetchDate, 60000); // Update date every minute
    const meetingInterval = setInterval(fetchMeetingCountdown, 60000); // Update meeting countdown every minute
    const budgetInterval = setInterval(fetchBudgetOverview, 300000); // Update budget every 5 minutes
    const rulesInterval = setInterval(fetchBuildingRules, 300000); // Update rules every 5 minutes

    return () => {
      clearInterval(greetingInterval);
      clearInterval(timeInterval);
      clearInterval(dateInterval);
      clearInterval(meetingInterval);
      clearInterval(budgetInterval);
      clearInterval(rulesInterval);
    };
  }, []);

  const getActionBoxes = () => {
    const boxes = [
      {
        title: 'Documents',
        icon: <FiFileText className="text-4xl text-blue-500" />,
        href: '/documents',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']
      },
      {
        title: 'Maintenance',
        icon: <FiTool className="text-4xl text-blue-500" />,
        href: '/maintenance',
        roles: ['admin', 'secretary', 'user', 'guest']
      },
      {
        title: 'Forum',
        icon: <FiMessageSquare className="text-4xl text-blue-500" />,
        href: '/forum',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']
      },
      {
        title: 'Strata Roll',
        icon: <FiUsers className="text-4xl text-blue-500" />,
        href: '/strata-roll',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']
      },
      {
        title: 'Planned Renovations',
        icon: <FiTool className="text-4xl text-blue-500" />,
        href: '/api/planned-renovations.php',
        roles: ['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']
      }
    ];

    if (user?.role !== 'secretary') {
      boxes.push({
        title: 'Finance',
        icon: <FiDollarSign className="text-4xl text-blue-500" />,
        href: '/finance',
        roles: ['admin', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Greeting Card */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-2xl font-semibold text-gray-800">{greeting} {user?.name || 'User'}</h2>
              <p className="text-gray-600">Role: {user?.role || 'user'}</p>
            </div>

            {/* Date and Time Card */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <FiClock className="text-2xl text-blue-500 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">Date & Time</h2>
              </div>
              <div className="space-y-2">
                <div className="flex items-center">
                  <FiCalendar className="text-xl text-blue-500 mr-2" />
                  <p className="text-gray-600 text-xl">{currentDate}</p>
                </div>
                <div className="flex items-center">
                  <FiClock className="text-xl text-blue-500 mr-2" />
                  <p className="text-gray-600 text-xl">{currentTime}</p>
                </div>
              </div>
            </div>

            {/* Meeting Countdown Card */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center">
                <FiMeeting className="text-2xl text-blue-500 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">Next Committee Meeting</h2>
              </div>
              <p className="text-gray-600 text-xl mt-2">{meetingCountdown}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Budget Overview Card - Visible to everyone */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <FiBudget className="text-2xl text-blue-500 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">Budget Overview</h2>
              </div>
              <div className="whitespace-pre-line text-gray-600">
                {budgetOverview}
              </div>
            </div>

            {/* Building Rules Card - Visible to everyone */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <FiBook className="text-2xl text-blue-500 mr-2" />
                <h2 className="text-2xl font-semibold text-gray-800">Building Rules</h2>
              </div>
              <div className="whitespace-pre-line text-gray-600">
                {buildingRules}
              </div>
            </div>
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
