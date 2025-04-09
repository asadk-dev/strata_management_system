import React from 'react';
import Head from 'next/head';
import { FiHome, FiUsers, FiTool, FiDollarSign, FiMessageSquare, FiShield } from 'react-icons/fi';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>About - Strata Management System</title>
        <meta name="description" content="Learn about our Strata Management System and its features" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">About Strata Management</h1>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">What is Strata Management?</h2>
          <p className="text-gray-700 mb-4">
            Strata management is the administration of a building or group of buildings where individual units are owned by different people, but common areas are shared. Our system helps manage these properties efficiently and transparently.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Key Responsibilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiHome className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Property Maintenance</h3>
              <p className="text-gray-700">Managing repairs, cleaning, and upkeep of common areas and facilities.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiDollarSign className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Financial Management</h3>
              <p className="text-gray-700">Handling levies, budgets, and financial reporting for the strata scheme.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiUsers className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Community Management</h3>
              <p className="text-gray-700">Facilitating communication and resolving disputes between owners.</p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Our Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiMessageSquare className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Community Forums</h3>
              <p className="text-gray-700">Engage with other residents, discuss building matters, and stay informed about community events.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiTool className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Maintenance Requests</h3>
              <p className="text-gray-700">Submit and track maintenance requests for your unit or common areas.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiDollarSign className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Financial Management</h3>
              <p className="text-gray-700">View your levies, make payments, and track your financial contributions.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiShield className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Secure Access</h3>
              <p className="text-gray-700">Role-based access control ensures sensitive information is only available to authorized users.</p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Benefits of Our System</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Transparent communication between owners and management</li>
            <li>Efficient handling of maintenance requests</li>
            <li>Easy access to financial records and payments</li>
            <li>Secure document storage and sharing</li>
            <li>Real-time updates on building matters</li>
            <li>Streamlined decision-making processes</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
