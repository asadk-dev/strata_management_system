import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

const Maintenance = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    priority: 'medium',
    unitNumber: user?.role === 'user' ? user.unitNumber : ''
  });
  const [activeTab, setActiveTab] = useState('current');

  useEffect(() => {
    fetchRequests();
  }, []);

  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/maintenance', {
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch requests');
      const data = await response.json();
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          ...newRequest,
          createdBy: user.username,
          name: user.name,
          unitNumber: user.role === 'user' ? user.unitNumber : newRequest.unitNumber
        })
      });

      if (!response.ok) throw new Error('Failed to create request');
      const data = await response.json();
      setRequests([...requests, data]);
      setShowCreateModal(false);
      setNewRequest({ 
        title: '', 
        description: '', 
        priority: 'medium',
        unitNumber: user?.role === 'user' ? user.unitNumber : ''
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const [chargeAmount, setChargeAmount] = useState('');
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      // If status is being set to completed, show charge modal first
      if (newStatus === 'completed') {
        setSelectedRequestId(id);
        setShowChargeModal(true);
        return;
      }

      const response = await fetch(`/api/maintenance/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update status');
      const data = await response.json();
      setRequests(requests.map(req => req.id === id ? data : req));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChargeSubmit = async () => {
    try {
      const charge = parseFloat(chargeAmount);
      if (isNaN(charge) || charge < 0) {
        setError('Please enter a valid charge amount');
        return;
      }

      const response = await fetch(`/api/maintenance/${selectedRequestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ 
          status: 'completed',
          charge: charge
        })
      });

      if (!response.ok) throw new Error('Failed to update status');
      const data = await response.json();
      setRequests(requests.map(req => req.id === selectedRequestId ? data : req));
      setShowChargeModal(false);
      setChargeAmount('');
      setSelectedRequestId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this request?')) return;

    try {
      const response = await fetch(`/api/maintenance/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });

      if (!response.ok) throw new Error('Failed to delete request');
      setRequests(requests.filter(req => req.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const showDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const filteredRequests = requests.filter(request => {
    if (activeTab === 'current') {
      return request.status !== 'completed';
    } else {
      return request.status === 'completed';
    }
  });

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Maintenance Requests</h1>
          <div className="flex space-x-4 mb-4">
            <button
              onClick={() => setActiveTab('current')}
              className={`px-4 py-2 rounded-lg ${activeTab === 'current' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              Current Requests
            </button>
            <button
              onClick={() => setActiveTab('previous')}
              className={`px-4 py-2 rounded-lg ${activeTab === 'previous' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              Previous Requests
            </button>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Create Request
          </button>
        </div>

        <div className="mb-6">
          <select
            className="border rounded-md px-4 py-2"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{request.title}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">Unit {request.unitNumber}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${request.priority === 'high' ? 'bg-red-100 text-red-800' : 
                        request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-green-100 text-green-800'}`}>
                      {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {user?.role === 'admin' ? (
                      <select
                        value={request.status}
                        onChange={(e) => handleStatusUpdate(request.id, e.target.value)}
                        className="border rounded px-2 py-1 text-sm"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    ) : (
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${request.status === 'completed' ? 'bg-green-100 text-green-800' : 
                          request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                          request.status === 'cancelled' ? 'bg-gray-100 text-gray-800' : 
                          'bg-yellow-100 text-yellow-800'}`}>
                        {request.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <p className="text-sm text-gray-500 mb-2">
                      Created: {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                    {request.charge && (
                      <p className="text-sm font-semibold text-green-600 mb-2">
                        Charged: ${request.charge}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    <button
                      onClick={() => showDetails(request)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Details
                    </button>
                    {(user?.role === 'admin' || request.createdBy === user?.email) && (
                      <button
                        onClick={() => handleDelete(request.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Charge Modal */}
      {showChargeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Set Maintenance Charge</h2>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Charge Amount ($)
              </label>
              <input
                type="number"
                className="w-full px-3 py-2 border rounded-md"
                value={chargeAmount}
                onChange={(e) => setChargeAmount(e.target.value)}
                min="0"
                step="0.01"
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowChargeModal(false);
                  setChargeAmount('');
                  setSelectedRequestId(null);
                }}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleChargeSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Request Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">Create Maintenance Request</h2>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Title
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={newRequest.title}
                  onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Description
                </label>
                <textarea
                  className="w-full px-3 py-2 border rounded-md"
                  rows="4"
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  required
                />
              </div>
              {user?.role === 'admin' && (
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Unit Number
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-md"
                    value={newRequest.unitNumber}
                    onChange={(e) => setNewRequest({ ...newRequest, unitNumber: e.target.value })}
                    required
                  />
                </div>
              )}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Priority
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={newRequest.priority}
                  onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">{selectedRequest.title}</h2>
            <div className="mb-4">
              <div className="font-bold text-gray-700">Description:</div>
              <p className="text-gray-600 whitespace-pre-wrap">{selectedRequest.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="font-bold text-gray-700">Priority:</div>
                <p className="text-gray-600 capitalize">{selectedRequest.priority}</p>
              </div>
              <div>
                <div className="font-bold text-gray-700">Status:</div>
                <p className="text-gray-600 capitalize">{selectedRequest.status.replace('_', ' ')}</p>
              </div>
              <div>
                <div className="font-bold text-gray-700">Unit:</div>
                <p className="text-gray-600">Unit {selectedRequest.unitNumber}</p>
              </div>
              <div>
                <div className="font-bold text-gray-700">Created By:</div>
                <p className="text-gray-600">{selectedRequest.createdBy}</p>
              </div>
              <div>
                <div className="font-bold text-gray-700">Created At:</div>
                <p className="text-gray-600">{new Date(selectedRequest.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <div className="font-bold text-gray-700">Last Updated:</div>
                <p className="text-gray-600">{new Date(selectedRequest.updatedAt).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
