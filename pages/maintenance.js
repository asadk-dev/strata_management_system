import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';

const Maintenance = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'pending',
    unitNumber: user?.role === 'user' ? user.unitNumber : ''
  });
  const [activeTab, setActiveTab] = useState('current');
  const [chargeAmount, setChargeAmount] = useState('');
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSecretary, setIsSecretary] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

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

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!['admin', 'secretary', 'user'].includes(user.role)) {
      router.push('/dashboard');
      return;
    }
    fetchRequests();
  }, [user, router]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          setIsAdmin(userData.role === 'admin');
          setIsSecretary(userData.role === 'secretary');
          setIsReadOnly(false);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    };

    fetchUser();
  }, []);

  if (!user || !['admin', 'secretary', 'user'].includes(user.role)) {
    return null;
  }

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
          status: 'pending',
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
        status: 'pending',
        unitNumber: user?.role === 'user' ? user.unitNumber : ''
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    const request = requests.find(r => r.id === id);
    if (request && request.status === 'completed') {
      setError('Cannot change status of completed requests');
      return;
    }

    try {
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
          charge: charge,
          paid: false
        })
      });

      if (!response.ok) throw new Error('Failed to update status');
      const data = await response.json();
      
      setRequests(requests.map(req => {
        if (req.id === selectedRequestId) {
          return {
            ...req,
            status: 'completed',
            charge: charge,
            paid: false
          };
        }
        return req;
      }));
      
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

  const renderTabs = () => (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex">
        <button
          onClick={() => setActiveTab('current')}
          className={`px-4 py-3 text-sm font-medium ${
            activeTab === 'current' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Current Requests
        </button>
        <button
          onClick={() => setActiveTab('charged')}
          className={`px-4 py-3 text-sm font-medium ${
            activeTab === 'charged' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Charged
        </button>
        <button
          onClick={() => setActiveTab('previous')}
          className={`px-4 py-3 text-sm font-medium ${
            activeTab === 'previous' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Previous Requests
        </button>
      </nav>
    </div>
  );

  const filterRequests = () => {
    return requests.filter(request => {
      if (!request || !request.status) return false;

      switch (activeTab) {
        case 'current':
          return request.status === 'pending' || request.status === 'in_progress';
        case 'charged':
          return request.status === 'completed' && request.charge > 0 && !request.paid;
        case 'previous':
          return request.status === 'cancelled' || (request.status === 'completed' && request.paid === true);
        default:
          return false;
      }
    });
  };

  const renderRequest = (request) => {
    if (request.status === 'completed') {
      return (
        <tr key={request.id} className="hover:bg-gray-50">
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="text-sm font-medium text-gray-900">
              {request.title}
            </div>
            <div className="text-sm text-gray-500">
              {request.unitNumber}
            </div>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              request.priority === 'high' ? 'bg-red-100 text-red-800' :
              request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              request.status === 'completed' ? 'bg-green-100 text-green-800' :
              request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
              request.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
              'bg-red-100 text-red-800'
            }`}>
              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="text-sm text-gray-900">
              {request.name}
            </div>
            <div className="text-sm text-gray-500">
              {request.createdAt.split('T')[0]}
            </div>
          </td>
          {request.status === 'completed' && (
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="text-sm text-gray-900">
                {request.paid ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Paid - ${request.charge}
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Unpaid - ${request.charge}
                  </span>
                )}
              </div>
            </td>
          )}
          <td className="px-6 py-4 whitespace-nowrap">
            <button
              onClick={() => showDetails(request)}
              className="text-blue-600 hover:text-blue-900 mr-4"
            >
              View
            </button>
            {(user.role === 'admin' || request.createdBy === user.email) && (
              <button
                onClick={() => handleDelete(request.id)}
                className="text-red-600 hover:text-red-900"
              >
                Delete
              </button>
            )}
          </td>
        </tr>
      );
    }

    return (
      <tr key={request.id} className="hover:bg-gray-50">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm font-medium text-gray-900">
            {request.title}
          </div>
          <div className="text-sm text-gray-500">
            {request.unitNumber}
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            request.priority === 'high' ? 'bg-red-100 text-red-800' :
            request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex space-x-2">
            <select
              value={request.status}
              onChange={(e) => handleStatusUpdate(request.id, e.target.value)}
              className="border rounded px-2 py-1"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm text-gray-900">
            {request.name}
          </div>
          <div className="text-sm text-gray-500">
            {request.createdAt.split('T')[0]}
          </div>
        </td>
        {request.status === 'completed' && (
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="text-sm text-gray-900">
              {request.paid ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Paid - ${request.charge}
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Unpaid - ${request.charge}
                </span>
              )}
            </div>
          </td>
        )}
        <td className="px-6 py-4 whitespace-nowrap">
          <button
            onClick={() => showDetails(request)}
            className="text-blue-600 hover:text-blue-900 mr-4"
          >
            View
          </button>
          {(user.role === 'admin' || request.createdBy === user.email) && (
            <button
              onClick={() => handleDelete(request.id)}
              className="text-red-600 hover:text-red-900"
            >
              Delete
            </button>
          )}
        </td>
      </tr>
    );
  };

  const handleNewRequest = () => {
    setSelectedRequest(null);
    setShowCreateModal(true);
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

  return (
    <ProtectedRoute allowedRoles={['admin', 'secretary']}>
      <div className="min-h-screen bg-gray-100">
        <Head>
          <title>Maintenance - Strata Management</title>
        </Head>

        <header className="bg-blue-600 text-white">
          <div className="w-full px-2">
            <div className="flex justify-between items-center h-16">
              <Link href="/dashboard" className="flex items-center text-white hover:text-gray-200 ml-2">
                <FiArrowLeft className="mr-2" /> Back to Dashboard
              </Link>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center mr-2"
              >
                <FiLogOut className="mr-2" /> Logout
              </button>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold">Maintenance Requests</h1>
            {!isReadOnly && (
              <button
                onClick={handleNewRequest}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                New Request
              </button>
            )}
          </div>

          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Priority</label>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="charged">Charged</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden">
            {renderTabs()}
            <div className="p-6">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filterRequests().map((request) => renderRequest(request))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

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
    </ProtectedRoute>
  );
};

export default Maintenance;
