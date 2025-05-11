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
    unitNumber: ''
  });
  const [activeTab, setActiveTab] = useState('current');
  const [chargeAmount, setChargeAmount] = useState('');
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSecretary, setIsSecretary] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [units, setUnits] = useState([]);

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
      console.log('Fetched requests:', data);
      setRequests(data.requests || []); // Access the requests array from the response
      setLoading(false);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const fetchUnits = async () => {
    try {
      const response = await fetch('/api/units', {
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch units');
      const data = await response.json();
      setUnits(Array.isArray(data.units) ? data.units : []); // <-- FIXED: always set an array
    } catch (err) {
      console.error('Error fetching units:', err);
      setUnits([]); // fallback to empty array so dropdown still works
    }
  };

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }
    if (!['admin', 'secretary', 'user', 'guest'].includes(user.role)) {
      router.push('/dashboard');
      return;
    }
    fetchRequests();
    if (user.role === 'admin' || user.role === 'secretary') {
      fetchUnits();
    }
  }, [user, router]);

  useEffect(() => {
    if (user) {
      setIsAdmin(user.role === 'admin');
      setIsSecretary(user.role === 'secretary');
      setIsReadOnly(user.role === 'user' || user.role === 'guest');
      setIsGuest(user.role === 'guest');
    }
  }, [user]);

  if (!user || !['admin', 'secretary', 'user', 'guest'].includes(user.role)) {
    return null;
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!newRequest.title || !newRequest.description || !newRequest.priority || !newRequest.unitNumber) {
        setError('Please fill in all required fields');
        return;
      }

      // Generate a unique ID for the new request
      const id = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : Math.random().toString(36).substr(2, 16);

      const now = new Date().toISOString();

      // Compose the request object to match your schema and legacy JSON
      const requestBody = {
        id,
        title: newRequest.title,
        description: newRequest.description,
        priority: newRequest.priority,
        status: 'pending',
        unitNumber: newRequest.unitNumber,
        createdBy: user.username,
        name: user.name,
        createdAt: now,
        updatedAt: now,
        charge: 0,
        paid: false
      };

      const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create request');
      }

      const data = await response.json();
      setRequests([data, ...requests]);
      setShowCreateModal(false);
      setNewRequest({ 
        title: '', 
        description: '', 
        priority: 'medium',
        status: 'pending',
        unitNumber: ''
      });
      setError(null);
    } catch (err) {
      console.error('Error creating request:', err);
      setError(err.message);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const response = await fetch(`/api/maintenance/${id}`, {  // Changed URL format
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update status');
      }

      const data = await response.json();
      console.log('Updated request:', data);
      
      // If status is being changed to completed, show charge modal
      if (newStatus === 'completed' && (isAdmin || isSecretary)) {
        setSelectedRequestId(id);
        setShowChargeModal(true);
      }

      // Update the request in state
      setRequests(requests.map(req => req.id === id ? data : req));
      setError(null);
    } catch (err) {
      console.error('Error updating status:', err);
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
          paid: false,
          chargeDate: new Date().toISOString()
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update request');
      }

      const data = await response.json();
      console.log('Updated request:', data);
      
      setRequests(requests.map(req => {
        if (req.id === selectedRequestId) {
          return data;
        }
        return req;
      }));
      
      setShowChargeModal(false);
      setChargeAmount('');
      setSelectedRequestId(null);
      setError(null);
    } catch (err) {
      console.error('Error updating charge:', err);
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this request?')) return;

    try {
      const response = await fetch(`/api/maintenance/${id}`, {  // Changed URL format
        method: 'DELETE',
        headers: getAuthHeader()
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete request');
      }

      setRequests(requests.filter(req => req.id !== id));
      setError(null);
    } catch (err) {
      console.error('Error deleting request:', err);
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
    let filtered = requests;

    // Apply priority filter
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(request => request.priority === selectedPriority);
    }

    // Apply status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(request => request.status === selectedStatus);
    }

    // Apply tab filter
    switch (activeTab) {
      case 'current':
        filtered = filtered.filter(request => 
          request.status === 'pending' || 
          request.status === 'in_progress'
        );
        break;
      case 'charged':
        filtered = filtered.filter(request => 
          request.status === 'completed' && 
          request.charge > 0 && 
          !request.paid
        );
        break;
      case 'previous':
        filtered = filtered.filter(request => 
          (request.status === 'completed' && request.paid) || 
          request.status === 'cancelled'
        );
        break;
      default:
        break;
    }

    return filtered;
  };

  const renderRequest = (request) => {
    const isOwner = request.createdBy === user.username;
    const canEdit = (isAdmin || isSecretary || isOwner) && !isGuest;
    const canDelete = (isAdmin || isSecretary) && !isGuest;
    const canUpdateStatus = (isAdmin || isSecretary) && !isGuest;

    return (
      <tr key={request.id} className="hover:bg-gray-50">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm font-medium text-gray-900">
            {request.title}
          </div>
          <div className="text-sm text-gray-500">
            Unit {request.unitNumber}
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
          {canUpdateStatus ? (
            <select
              value={request.status}
              onChange={(e) => handleStatusUpdate(request.id, e.target.value)}
              className="border rounded px-2 py-1"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          ) : (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              request.status === 'completed' ? 'bg-green-100 text-green-800' :
              request.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
              request.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
            </span>
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="text-sm text-gray-900">
            {request.name}
          </div>
          <div className="text-sm text-gray-500">
            {new Date(request.createdAt).toLocaleDateString()}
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
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          <button
            onClick={() => showDetails(request)}
            className="text-blue-600 hover:text-blue-900 mr-4"
          >
            View
          </button>
          {canDelete && (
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
    <ProtectedRoute allowedRoles={['admin', 'secretary', 'user', 'guest']}>
      <div className="min-h-screen bg-gray-50">
        <Head>
          <title>Maintenance Requests - Strata</title>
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

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Maintenance Requests</h1>
            {/* Show button for non-guest roles */}
            {!isGuest && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Create Request
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="p-6">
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
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
            {renderTabs()}
            <div className="p-6">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Request
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created By
                    </th>
                    {requests.some(r => r.status === 'completed') && (
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Payment Status
                      </th>
                    )}
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center">
                        Loading...
                      </td>
                    </tr>
                  ) : filterRequests().length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                        No maintenance requests found
                      </td>
                    </tr>
                  ) : (
                    filterRequests().map(renderRequest)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create Request Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Create Maintenance Request</h2>
              <form onSubmit={handleCreate}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    value={newRequest.title}
                    onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newRequest.description}
                    onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Priority</label>
                  <select
                    value={newRequest.priority}
                    onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Unit Number</label>
                  {isAdmin || isSecretary ? (
                    <select
                      value={newRequest.unitNumber}
                      onChange={(e) => setNewRequest({ ...newRequest, unitNumber: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                      required
                    >
                      <option value="">Select Unit</option>
                      {(Array.isArray(units) ? units : []).map(unit => (
                        <option key={unit.unitNumber} value={unit.unitNumber}>
                          Unit {unit.unitNumber}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={newRequest.unitNumber}
                      onChange={(e) => setNewRequest({ ...newRequest, unitNumber: e.target.value })}
                      className="w-full border rounded px-3 py-2"
                      required
                    />
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Charge Modal */}
        {showChargeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add Charge</h2>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Amount</label>
                <input
                  type="number"
                  value={chargeAmount}
                  onChange={(e) => setChargeAmount(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setShowChargeModal(false);
                    setChargeAmount('');
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleChargeSubmit}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                  Add Charge
                </button>
              </div>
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
