import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut, FiUsers, FiEdit, FiSave, FiXCircle } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';

const StrataRoll = () => {
  const { user, logout } = useAuth();
  const [rollData, setRollData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState({}); // { 'username': true }
  const [editedData, setEditedData] = useState({}); // { 'username': { ...user data } }

  // Permissions check
  const canEdit = user?.role === 'admin' || user?.role === 'secretary';

  useEffect(() => {
    fetchStrataRoll();
  }, []);

  const getAuthHeader = () => {
    if (!user) return {};
    return { 'Authorization': `Bearer ${btoa(JSON.stringify(user))}` };
  };

  const fetchStrataRoll = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/strata-roll', { headers: getAuthHeader() });
      if (!response.ok) {
         const errorData = await response.json().catch(() => ({}));
         throw new Error(errorData.error || 'Failed to fetch strata roll data');
      } 
      const data = await response.json();
      // First set the users array
      const users = data.users || [];
      // Then filter it
      const filteredUsers = users.filter(member => member.role && !['admin', 'user'].includes(member.role));
      setRollData(filteredUsers);
      setError(null);
    } catch (err) {
      console.error("Error fetching strata roll:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (member) => {
    setEditMode({ ...editMode, [member.username]: true });
    // Make a copy of the member data for editing
    setEditedData({ ...editedData, [member.username]: { ...member } });
  };

  const handleCancelEdit = (username) => {
    const newEditMode = { ...editMode };
    delete newEditMode[username];
    setEditMode(newEditMode);
    const newEditedData = { ...editedData };
    delete newEditedData[username];
    setEditedData(newEditedData);
  };

  const handleInputChange = (username, field, value) => {
    setEditedData({
      ...editedData,
      [username]: { ...editedData[username], [field]: value }
    });
  };

  const handleSave = async (username) => {
    // Always include username in the body
    const memberDataToSave = { ...editedData[username], username };
    if (!memberDataToSave) return;
  
    // Prevent saving if essential data is missing (add more checks as needed)
    if (!memberDataToSave.name || !memberDataToSave.email || !memberDataToSave.role) {
        alert("Name, Email, and Role cannot be empty.");
        return;
    }
  
    setLoading(true); // Indicate saving process
    try {
      // Remove the ?username=... from the URL, backend uses only the body
      const response = await fetch('/api/strata-roll', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(memberDataToSave)
      });
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update strata roll');
      }
      
      const savedData = await response.json();
  
      // Update local state with the data confirmed by the server
      setRollData(rollData.map(member => member.username === username ? savedData : member));
      handleCancelEdit(username); // Exit edit mode
      setError(null);
      alert('Strata roll updated successfully!');
  
    } catch (err) {
      console.error("Error saving strata roll:", err);
      setError(`Failed to save changes for ${username}: ${err.message}`);
      alert(`Error: ${err.message}`);
    } finally {
        setLoading(false);
    }
  };

  const renderMemberRow = (member) => {
    const isEditing = editMode[member.username];
    const currentData = isEditing ? editedData[member.username] : member;

    return (
      <tr key={member.username} className={`hover:bg-gray-50 ${isEditing ? 'bg-yellow-50' : ''}`}>
        <td className="px-6 py-4 whitespace-nowrap">
          {isEditing && canEdit ? (
            <input 
              type="text" 
              value={currentData.name}
              onChange={(e) => handleInputChange(member.username, 'name', e.target.value)}
              className="border rounded px-2 py-1 w-full"
            />
          ) : (
            currentData.name
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          {isEditing && canEdit ? (
            <select 
              value={currentData.role}
              onChange={(e) => handleInputChange(member.username, 'role', e.target.value)}
              className="border rounded px-2 py-1 w-full"
            >
              {/* Define allowed roles for strata members */}
              <option value="treasurer">Treasurer</option>
              <option value="secretary">Secretary</option>
              <option value="chairperson">Chairperson</option>
              <option value="committee_member">Committee Member</option>
            </select>
          ) : (
            // Display role nicely
            (currentData.role?.charAt(0).toUpperCase() + currentData.role?.slice(1).replace('_', ' ')) || 'N/A'
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
           {isEditing && canEdit ? (
            <input 
              type="email" 
              value={currentData.email}
              onChange={(e) => handleInputChange(member.username, 'email', e.target.value)}
              className="border rounded px-2 py-1 w-full"
            />
          ) : (
             currentData.email
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
           {isEditing && canEdit ? (
            <input 
              type="text" // Consider using type="tel"
              value={currentData.phone || ''} // Handle potentially null phone numbers
              onChange={(e) => handleInputChange(member.username, 'phone', e.target.value)}
              className="border rounded px-2 py-1 w-full"
            />
          ) : (
            currentData.phone || '-' // Display dash if no phone number
          )}
        </td>
        {/* Edit/Save/Cancel Buttons */} 
        {canEdit && (
          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
            {isEditing ? (
              <div className="flex items-center justify-end space-x-2">
                <button 
                  onClick={() => handleSave(member.username)}
                  className="text-green-600 hover:text-green-900"
                  title="Save"
                  disabled={loading} // Disable save button while loading/saving
                >
                  <FiSave size={18} />
                </button>
                <button 
                  onClick={() => handleCancelEdit(member.username)}
                  className="text-red-600 hover:text-red-900"
                  title="Cancel"
                  disabled={loading} // Disable cancel button while loading/saving
                 >
                  <FiXCircle size={18} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => handleEdit(member)} 
                className="text-indigo-600 hover:text-indigo-900"
                title="Edit"
                disabled={loading} // Disable edit button while loading
              >
                <FiEdit size={18} />
              </button>
            )}
          </td>
        )}
      </tr>
    );
  };

  return (
    <ProtectedRoute allowedRoles={['admin', 'secretary', 'user', 'treasurer', 'committee_member', 'chairperson', 'guest']}> {/* No specific roles needed here, API handles GET access */}
      <div className="min-h-screen bg-gray-100">
      <Head>
          <title>Strata Roll - Strata Management</title>
      </Head>
        
        <header className="bg-blue-600 text-white">
          {/* Standard Header */} 
          <div className="w-full px-2">
            <div className="flex justify-between items-center h-16">
              <Link href="/dashboard" className="flex items-center text-white hover:text-gray-200 ml-2">
                <FiArrowLeft className="mr-2" /> Back to Dashboard
              </Link>
              <div className="flex items-center">
                {/* Add any header actions if needed */}
                 <span className="mr-4">Welcome, {user?.name || 'User'}!</span> 
                 <button
                  onClick={logout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center mr-2"
                 >
                  <FiLogOut className="mr-2" /> Logout
          </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-6">
             <h1 className="text-3xl font-bold flex items-center"><FiUsers className="mr-3"/>Strata Roll</h1>
             {/* Add buttons or actions here if needed, e.g., export */}
        </div>

          {loading && <div className="text-center p-4">Loading Strata Roll...</div>}
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">Error: {error}</div>}

          {!loading && (
            <div className="bg-white shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    {canEdit && (
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                  {rollData.length > 0 ? (
                    rollData.map(renderMemberRow)
                  ) : (
                    <tr>
                      <td colSpan={canEdit ? 5 : 4} className="px-6 py-4 text-center text-gray-500">
                        No strata committee members found.
                  </td>
                </tr>
                  )}
            </tbody>
          </table>
            </div>
          )}
        </div>
    </div>
    </ProtectedRoute>
  );
};

export default StrataRoll;
