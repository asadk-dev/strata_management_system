import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const LevyNotices = () => {
  const levies = [
    { id: 1, unit: '101', quarter: 'Q2 2025', amount: '$1,500', status: 'Paid', dueDate: '2025-06-30' },
    { id: 2, unit: '102', quarter: 'Q2 2025', amount: '$1,500', status: 'Pending', dueDate: '2025-06-30' },
    { id: 3, unit: '201', quarter: 'Q2 2025', amount: '$1,500', status: 'Overdue', dueDate: '2025-06-30' },
    { id: 4, unit: '202', quarter: 'Q2 2025', amount: '$1,500', status: 'Paid', dueDate: '2025-06-30' },
  ];

  return (
    <div className="min-h-screen">
      <Head>
        <title>Levy Notices - Building Management</title>
        <meta name="description" content="Manage and view levy notices" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Levy Notices</h1>
        
        <div className="mb-6 space-x-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Generate New Notices
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
            Export to Excel
          </button>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quarter</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {levies.map((levy) => (
                <tr key={levy.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{levy.unit}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{levy.quarter}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{levy.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{levy.dueDate}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${levy.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                        levy.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'}`}>
                      {levy.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-900 mr-4">View</button>
                    <button className="text-blue-600 hover:text-blue-900">Send Reminder</button>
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

export default LevyNotices;
