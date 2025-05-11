import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut, FiHome, FiUser, FiCheck, FiX } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';

const UnitManagement = () => {
  const { user, logout } = useAuth();
  const [units, setUnits] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFloor, setFilterFloor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Load all data at once
    loadAllData();
  }, []);

  // Helper to get auth header for API requests
  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch units data
      const unitsResponse = await fetch('/api/units?action=all', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      });
      
      if (!unitsResponse.ok) {
        throw new Error('Failed to fetch units data');
      }
      
      const unitsData = await unitsResponse.json();
      setUnits(unitsData.units || []);
      
      // Fetch users data
      const usersResponse = await fetch('/api/users', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      });
      
      if (!usersResponse.ok) {
        throw new Error('Failed to fetch users data');
      }
      
      const usersData = await usersResponse.json();
      setUsers(usersData.users || []);
      
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data: ' + err.message);
      setLoading(false);
    }
  };

  const handleAssignUnit = async () => {
    if (!selectedUnit || !selectedUser) {
      setError('Please select both a unit and a user');
      return;
    }
    
    try {
      const response = await fetch('/api/units', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          action: 'assign',
          unitNumber: selectedUnit.unitNumber,
          username: selectedUser
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign unit');
      }
      
      const result = await response.json();
      setSuccessMessage(result.message);
      
      // Reset form and close modal
      setShowAssignModal(false);
      setSelectedUnit(null);
      setSelectedUser('');
      
      // Reload data to reflect changes
      await loadAllData();
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnassignUnit = async (unit) => {
    if (!confirm(`Are you sure you want to unassign unit ${unit.unitNumber} from ${unit.ownerName || unit.owner}?`)) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/units', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          action: 'unassign',
          unitNumber: unit.unitNumber
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to unassign unit');
      }
      
      const result = await response.json();
      setSuccessMessage(result.message);
      
      // Reload data to reflect changes
      await loadAllData();
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter units based on search term and filters
  const filteredUnits = units.filter(unit => {
    // Filter by search term
    const searchMatch = 
      unit.unitNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (unit.ownerName && unit.ownerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (unit.owner && unit.owner.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Filter by floor
    const floorMatch = filterFloor === 'all' || unit.floor.toString() === filterFloor;
    
    // Filter by status
    const statusMatch = 
      filterStatus === 'all' || 
      (filterStatus === 'assigned' && unit.owner) || 
      (filterStatus === 'unassigned' && !unit.owner);
    
    return searchMatch && floorMatch && statusMatch;
  });

  // Get unique floors for filter dropdown
  const floors = [...new Set(units.map(unit => unit.floor))].sort((a, b) => a - b);

  // Render the component content based on loading state
  const isGuest = user?.role === 'guest';
  const renderContent = () => {
    if (loading) return <div className="text-center p-4">Loading...</div>;
    if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

    return (
      <div className="min-h-screen bg-gray-100">
        <Head>
          <title>Unit Management - Strata Management</title>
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-6">Unit Management</h1>
            
            {successMessage && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4">
                <span className="block sm:inline">{successMessage}</span>
              </div>
            )}
            
            {/* Filters and Search */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Search */}
                  <div className="w-full md:w-64">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      placeholder="Search by unit number or owner"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  {/* Floor Filter */}
                  <div className="w-full md:w-40">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
                    <select
                      className="w-full px-3 py-2 border rounded-md"
                      value={filterFloor}
                      onChange={(e) => setFilterFloor(e.target.value)}
                    >
                      <option value="all">All Floors</option>
                      {floors.map(floor => (
                        <option key={floor} value={floor.toString()}>Floor {floor}</option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Status Filter */}
                  <div className="w-full md:w-40">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      className="w-full px-3 py-2 border rounded-md"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Units</option>
                      <option value="assigned">Assigned</option>
                      <option value="unassigned">Unassigned</option>
                    </select>
                  </div>
                </div>
                
                {/* Assign Unit Button */}
                {!isGuest && (
                  <div className="mt-4 md:mt-0">
                    <button
                      onClick={() => setShowAssignModal(true)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      Assign Unit
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            {/* Units Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Unit</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Floor</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Size</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Bedrooms</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Bathrooms</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Car Spaces</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Owner</th>
                      {!isGuest && <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredUnits.map(unit => (
                      <tr key={unit.unitNumber} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{unit.unitNumber}</td>
                        <td className="py-3 px-4">{unit.floor}</td>
                        <td className="py-3 px-4">{unit.size} m²</td>
                        <td className="py-3 px-4">{unit.bedrooms}</td>
                        <td className="py-3 px-4">{unit.bathrooms}</td>
                        <td className="py-3 px-4">{unit.carSpaces}</td>
                        <td className="py-3 px-4">
                          {unit.owner ? (
                            <div>
                              <div className="font-medium">{unit.ownerName || unit.owner}</div>
                              {unit.ownerEmail && (
                                <div className="text-xs text-gray-500">{unit.ownerEmail}</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">Unassigned</span>
                          )}
                        </td>
                        {!isGuest && (
                          <td className="py-3 px-4">
                            {unit.owner ? (
                              <button
                                onClick={() => handleUnassignUnit(unit)}
                                className="text-red-600 hover:text-red-800"
                                title="Unassign Unit"
                              >
                                <FiX size={18} />
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedUnit(unit);
                                  setShowAssignModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800"
                                title="Assign Unit"
                              >
                                <FiUser size={18} />
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredUnits.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No units match your search criteria
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Assign Unit Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">
                {selectedUnit ? `Assign Unit ${selectedUnit.unitNumber}` : 'Assign Unit'}
              </h2>
              
              {!selectedUnit && (
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Select Unit
                  </label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={selectedUnit ? selectedUnit.unitNumber : ''}
                    onChange={(e) => {
                      const unit = units.find(u => u.unitNumber === e.target.value);
                      setSelectedUnit(unit || null);
                    }}
                    required
                  >
                    <option value="">Select a unit...</option>
                    {units
                      .filter(unit => !unit.owner)
                      .sort((a, b) => a.unitNumber.localeCompare(b.unitNumber))
                      .map(unit => (
                        <option key={unit.unitNumber} value={unit.unitNumber}>
                          Unit {unit.unitNumber} - {unit.bedrooms} bed, {unit.bathrooms} bath
                        </option>
                      ))}
                  </select>
                </div>
              )}
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Select Owner
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  required
                >
                  <option value="">Select a user...</option>
                  {users
                    .filter(u => u.role === 'user')
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map(user => (
                      <option key={user.username} value={user.username}>
                        {user.name} ({user.username})
                      </option>
                    ))}
                </select>
              </div>
              
              {selectedUnit && (
                <div className="mb-6 bg-gray-50 p-3 rounded-md">
                  <h3 className="font-semibold text-sm text-gray-700 mb-2">Unit Details</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Floor:</div>
                    <div>{selectedUnit.floor}</div>
                    <div>Size:</div>
                    <div>{selectedUnit.size} m²</div>
                    <div>Bedrooms:</div>
                    <div>{selectedUnit.bedrooms}</div>
                    <div>Bathrooms:</div>
                    <div>{selectedUnit.bathrooms}</div>
                    <div>Car Spaces:</div>
                    <div>{selectedUnit.carSpaces}</div>
                  </div>
                </div>
              )}
              
              <div className="flex space-x-2 mt-6">
                <button
                  onClick={handleAssignUnit}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Assign Unit
                </button>
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedUnit(null);
                    setSelectedUser('');
                  }}
                  className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Only allow admin access
  if (user && user.role !== 'admin' && user.role !== 'secretary' && user.role !== 'guest') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-700 mb-6">
            You do not have permission to access this page. This page is only available to administrators and secretaries.
          </p>
          <Link href="/dashboard" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return renderContent();
};

const UnitManagementPage = () => {
  return (
    <ProtectedRoute allowedRoles={['admin', 'secretary', 'guest']}>
      <UnitManagement />
    </ProtectedRoute>
  );
};

export default UnitManagementPage;
