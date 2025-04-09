import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FiHome, FiUsers, FiTool, FiDollarSign, FiMessageSquare, FiShield, FiMapPin, FiLayers, FiCalendar, FiStar } from 'react-icons/fi';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>About - Strata Management System</title>
        <meta name="description" content="Learn about our Strata Management System and its features" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <div className="container mx-auto">
          <Link href="/" className="text-2xl font-bold hover:text-gray-200">Strata Management</Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">About {process.env.NEXT_PUBLIC_BUILDING_NAME}</h1>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Building Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiMapPin className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Address</h3>
              <p className="text-gray-700">{process.env.NEXT_PUBLIC_BUILDING_ADDRESS}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiLayers className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Building Details</h3>
              <p className="text-gray-700">
                {process.env.NEXT_PUBLIC_TOTAL_UNITS} Units<br />
                {process.env.NEXT_PUBLIC_BUILDING_FLOORS} Floors<br />
                Built in {process.env.NEXT_PUBLIC_BUILDING_YEAR}<br />
                {process.env.NEXT_PUBLIC_BUILDING_SIZE} m² Total Area
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <FiStar className="text-4xl text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Building Features</h3>
              <p className="text-gray-700">{process.env.NEXT_PUBLIC_BUILDING_FEATURES}</p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Management Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-2">{process.env.NEXT_PUBLIC_MANAGEMENT_COMPANY}</h3>
              <p className="text-gray-700">
                Email: {process.env.NEXT_PUBLIC_MANAGEMENT_EMAIL}<br />
                Phone: {process.env.NEXT_PUBLIC_MANAGEMENT_PHONE}
              </p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">What is Strata Management?</h2>
          <p className="text-gray-700 mb-4">
            Strata management is a website used by the Strata and its committee to manage the building and its common areas. Our system helps manage different unit properties, as well as unit owners efficiently and transparently.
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
              <p className="text-gray-700">Role-based access control ensures sensitive information is only available to authorised users.</p>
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
