import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const Maintenance = () => {
  const requests = [
    { id: 1, unit: '101', issue: 'Leaking Tap', priority: 'Medium', status: 'Open', date: '2025-04-01' },
    { id: 2, unit: '102', issue: 'Broken Light', priority: 'Low', status: 'In Progress', date: '2025-04-02' },
    { id: 3, unit: '201', issue: 'AC Not Working', priority: 'High', status: 'Open', date: '2025-04-03' },
    { id: 4, unit: '202', issue: 'Door Lock Issue', priority: 'Medium', status: 'Completed', date: '2025-04-04' },
  ];

  return (
    <div className="min-h-screen">
      <Head>
        <title>Maintenance Requests - Building Management</title>
        <meta name="description" content="View and manage maintenance requests" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Maintenance Requests</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Requests</h3>
            <p className="text-2xl text-blue-600">15</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Open</h3>
            <p className="text-2xl text-yellow-600">8</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">In Progress</h3>
            <p className="text-2xl text-orange-600">4</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Completed</h3>
            <p className="text-2xl text-green-600">3</p>
          </div>
        </div>

        <div className="mb-6">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            New Maintenance Request
          </button>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{request.unit}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{request.issue}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${request.priority === 'High' ? 'bg-red-100 text-red-800' : 
                        request.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-green-100 text-green-800'}`}>
                      {request.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${request.status === 'Open' ? 'bg-yellow-100 text-yellow-800' : 
                        request.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 
                        'bg-green-100 text-green-800'}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{request.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-900 mr-4">Update</button>
                    <button className="text-blue-600 hover:text-blue-900">Details</button>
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

export default Maintenance;
