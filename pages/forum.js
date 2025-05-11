import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';

const Forum = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNewForumModal, setShowNewForumModal] = useState(false);
  const [newForum, setNewForum] = useState({ title: '', content: '', category: 'General' });
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchForums();
  }, []);

  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  const fetchForums = async () => {
    try {
      const response = await fetch('/api/forums', {
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch forums');
      
      const data = await response.json();
      setForums(data.forums || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createForum = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to create a forum post');
      return;
    }
  
    try {
      const response = await fetch('/api/forums', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          title: newForum.title,
          content: newForum.content,
          category: newForum.category
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create forum');
      }
      
      const data = await response.json();
      setForums([data.forum, ...forums]);
      setShowNewForumModal(false);
      setNewForum({ title: '', content: '', category: 'General' });
    } catch (err) {
      console.error('Forum creation error:', err);
      setError(err.message);
    }
  };

  const filteredForums = forums
    .filter(forum => 
      (!selectedCategory || forum.category === selectedCategory) &&
      (!searchTerm || 
        forum.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        forum.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>Forum - Strata Management</title>
      </Head>

      <header className="bg-blue-600 text-white">
        <div className="w-full px-2">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center text-white hover:text-gray-200 ml-2">
              <FiArrowLeft className="mr-2" /> Back to Dashboard
            </Link>
            <button
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center mr-2"
            >
              <FiLogOut className="mr-2" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Community Forum</h1>
        
        <div className="flex justify-between items-center mb-6">
          <div className="space-x-2">
            {user?.role !== 'guest' && (
              <button 
                onClick={() => user ? setShowNewForumModal(true) : alert('Please log in to create a forum post')}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                New Discussion
              </button>
            )}
            <select 
              className="border rounded-md px-4 py-2"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="Announcements">Announcements</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Improvements">Improvements</option>
              <option value="General">General</option>
            </select>
          </div>
          <div>
            <input 
              type="text" 
              placeholder="Search discussions..." 
              className="border rounded-md px-4 py-2 w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Replies</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Update</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredForums.map((forum) => (
                <tr 
                  key={forum.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/forums/${forum.id}`)}
                >
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-blue-600">{forum.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${forum.category === 'Announcements' ? 'bg-red-100 text-red-800' : 
                      forum.category === 'Maintenance' ? 'bg-yellow-100 text-yellow-800' :
                      forum.category === 'Improvements' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'}`}>
                      {forum.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{forum.authorId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{forum.comments?.length || 0}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(forum.updatedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showNewForumModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">Create New Discussion</h2>
            <form onSubmit={createForum}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Title
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={newForum.title}
                  onChange={(e) => setNewForum({ ...newForum, title: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Category
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={newForum.category}
                  onChange={(e) => setNewForum({ ...newForum, category: e.target.value })}
                >
                  <option value="General">General</option>
                  <option value="Announcements">Announcements</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Improvements">Improvements</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Content
                </label>
                <textarea
                  className="w-full px-3 py-2 border rounded-md"
                  rows="4"
                  value={newForum.content}
                  onChange={(e) => setNewForum({ ...newForum, content: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewForumModal(false)}
                  className="px-4 py-2 border rounded-md hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Forum;


const handleCommentSubmit = async (forumId, comment) => {
  try {
    const response = await fetch(`/api/forums/${forumId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ content: comment })
    });

    if (!response.ok) {
      throw new Error('Failed to add comment');
    }

    const data = await response.json();
    
    // Update the forums state with the new comment
    setForums(prevForums => 
      prevForums.map(forum => {
        if (forum.id === forumId) {
          return {
            ...forum,
            comments: [...(forum.comments || []), data.comment]
          };
        }
        return forum;
      })
    );
  } catch (error) {
    console.error('Error adding comment:', error);
    setError('Failed to add comment');
  }
};
