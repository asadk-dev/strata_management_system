import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const Forum = () => {
  const discussions = [
    { 
      id: 1, 
      title: 'Building Painting Schedule', 
      author: 'John Smith',
      unit: '101',
      replies: 5,
      lastUpdate: '2025-04-03',
      category: 'Maintenance'
    },
    { 
      id: 2, 
      title: 'New Garden Proposal', 
      author: 'Jane Doe',
      unit: '102',
      replies: 8,
      lastUpdate: '2025-04-02',
      category: 'Improvements'
    },
    { 
      id: 3, 
      title: 'Parking Rules Reminder', 
      author: 'Building Manager',
      unit: 'Admin',
      replies: 12,
      lastUpdate: '2025-04-01',
      category: 'Announcements'
    },
    { 
      id: 4, 
      title: 'Weekend BBQ Area Booking', 
      author: 'Robert Johnson',
      unit: '201',
      replies: 3,
      lastUpdate: '2025-04-04',
      category: 'General'
    },
  ];

  return (
    <div className="min-h-screen">
      <Head>
        <title>Community Forum - Building Management</title>
        <meta name="description" content="Community forum for building residents" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Community Forum</h1>
        
        <div className="flex justify-between items-center mb-6">
          <div className="space-x-2">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
              New Discussion
            </button>
            <select className="border rounded-md px-4 py-2">
              <option value="">All Categories</option>
              <option value="announcements">Announcements</option>
              <option value="maintenance">Maintenance</option>
              <option value="improvements">Improvements</option>
              <option value="general">General</option>
            </select>
          </div>
          <div>
            <input 
              type="text" 
              placeholder="Search discussions..." 
              className="border rounded-md px-4 py-2 w-64"
            />
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topic</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Replies</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Update</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {discussions.map((discussion) => (
                <tr key={discussion.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-blue-600">{discussion.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${discussion.category === 'Announcements' ? 'bg-red-100 text-red-800' : 
                        discussion.category === 'Maintenance' ? 'bg-yellow-100 text-yellow-800' : 
                        discussion.category === 'Improvements' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'}`}>
                      {discussion.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{discussion.author}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{discussion.unit}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{discussion.replies}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{discussion.lastUpdate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default Forum;
