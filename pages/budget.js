import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const Budget = () => {
  const budgetItems = [
    { id: 1, category: 'Administrative', item: 'Insurance', budgeted: '$15,000', actual: '$14,500', variance: '$500' },
    { id: 2, category: 'Maintenance', item: 'Cleaning', budgeted: '$12,000', actual: '$11,800', variance: '$200' },
    { id: 3, category: 'Utilities', item: 'Electricity', budgeted: '$8,000', actual: '$8,500', variance: '-$500' },
    { id: 4, category: 'Repairs', item: 'General Repairs', budgeted: '$10,000', actual: '$9,000', variance: '$1,000' },
  ];

  return (
    <div className="min-h-screen">
      <Head>
        <title>Budget Management - Building Management</title>
        <meta name="description" content="Manage building budget and expenses" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Budget Management</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Budget</h3>
            <p className="text-2xl text-blue-600">$45,000</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Spent</h3>
            <p className="text-2xl text-green-600">$43,800</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Remaining</h3>
            <p className="text-2xl text-yellow-600">$1,200</p>
          </div>
        </div>

        <div className="mb-6 space-x-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Add Budget Item
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
            Generate Report
          </button>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budgeted</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Variance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {budgetItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{item.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.item}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.budgeted}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{item.actual}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={item.variance.startsWith('-') ? 'text-red-600' : 'text-green-600'}>
                      {item.variance}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-900 mr-4">Edit</button>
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

export default Budget;
