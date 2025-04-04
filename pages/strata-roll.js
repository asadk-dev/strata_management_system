import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const StrataRoll = () => {
  const owners = [
    { id: 1, unit: '101', name: 'John Smith', contact: 'john@email.com', entitlement: '100' },
    { id: 2, unit: '102', name: 'Jane Doe', contact: 'jane@email.com', entitlement: '100' },
    { id: 3, unit: '201', name: 'Robert Johnson', contact: 'robert@email.com', entitlement: '100' },
    { id: 4, unit: '202', name: 'Sarah Wilson', contact: 'sarah@email.com', entitlement: '100' },
  ];

  return (
    <div className="min-h-screen">
      <Head>
        <title>Strata Roll - Building Management</title>
        <meta name="description" content="View and manage the strata roll" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Strata Roll</h1>
        
        <div className="mb-6">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Add New Owner
          </button>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Entitlement</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {owners.map((owner) => (
                <tr key={owner.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{owner.unit}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{owner.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{owner.contact}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{owner.entitlement}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-900 mr-4">Edit</button>
                    <button className="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default StrataRoll;
