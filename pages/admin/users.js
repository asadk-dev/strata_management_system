import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import Head from 'next/head';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ 
    username: '', 
    password: '', 
    name: '', 
    email: '',
    phone: '',
    role: 'user',
    unitNumber: '',
    primaryContact: true
  });
  const [editUser, setEditUser] = useState(null);
  const [error, setError] = useState('');
  const { user, logout } = useAuth();
  const router = useRouter();

  // Role limits
  const roleLimits = {
    secretary: 1,
    treasurer: 1,
    chairperson: 1,
    committee_member: 4
  };

  // Protect admin route
  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'guest')) {
      router.push('/');
    }
  }, [user, router]);

  const isGuest = user?.role === 'guest';

  // Fetch users
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        }
      });
      const data = await response.json();
      // Handle the new API response format which returns {users: [...]}  
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to fetch users');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    // Check role limits
    if (roleLimits[newUser.role]) {
      const currentCount = users.filter(u => u.role === newUser.role).length;
      if (currentCount >= roleLimits[newUser.role]) {
        setError(`Cannot add more ${newUser.role}s. Maximum limit reached (${roleLimits[newUser.role]}).`);
        return;
      }
    }
    
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        },
        body: JSON.stringify(newUser),
      });
      if (response.ok) {
        setNewUser({ 
          username: '', 
          password: '', 
          name: '', 
          email: '',
          phone: '',
          role: 'user',
          unitNumber: '',
          primaryContact: true
        });
        fetchUsers();
      } else {
        setError('Failed to add user');
      }
    } catch (error) {
      setError('Failed to add user');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    
    // Check role limits when changing roles
    if (editUser.role !== users.find(u => u.username === editUser.username)?.role) {
      if (roleLimits[editUser.role]) {
        const currentCount = users.filter(u => u.role === editUser.role).length;
        if (currentCount >= roleLimits[editUser.role]) {
          setError(`Cannot change role to ${editUser.role}. Maximum limit reached (${roleLimits[editUser.role]}).`);
          return;
        }
      }
    }
    
    try {
      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        },
        body: JSON.stringify(editUser),
      });
      if (response.ok) {
        setEditUser(null);
        fetchUsers();
      } else {
        setError('Failed to update user');
      }
    } catch (error) {
      setError('Failed to update user');
    }
  };

  const handleDeleteUser = async (username) => {
    try {
      const response = await fetch('/api/users', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        },
        body: JSON.stringify({ username }),
      });
      if (response.ok) {
        fetchUsers();
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      setError('Failed to delete user');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>User Management - Strata Management</title>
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
        {/* Main Content */}
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">User Management</h1>
            
            {error && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>}

            {/* Add User Form */}
            {!isGuest && (
              <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h2 className="text-xl font-semibold mb-4">Add New User</h2>
                <form onSubmit={handleAddUser} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Username</label>
                      <input
                        type="text"
                        value={newUser.username}
                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Password</label>
                      <input
                        type="password"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <input
                        type="text"
                        value={newUser.name}
                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <input
                        type="text"
                        value={newUser.phone}
                        onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Unit Number</label>
                      <input
                        type="text"
                        value={newUser.unitNumber}
                        onChange={(e) => setNewUser({ ...newUser, unitNumber: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Role</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="treasurer">Treasurer</option>
                        <option value="secretary">Secretary</option>
                        <option value="chairperson">Chairperson</option>
                        <option value="committee_member">Committee Member</option>
                      </select>
                      {roleLimits[newUser.role] && (
                        <p className="text-xs text-gray-500 mt-1">
                          {users.filter(u => u.role === newUser.role).length} of {roleLimits[newUser.role]} {newUser.role}s
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Primary Contact</label>
                      <select
                        value={newUser.primaryContact ? "true" : "false"}
                        onChange={(e) => setNewUser({ ...newUser, primaryContact: e.target.value === "true" })}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                      >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Add User
                  </button>
                </form>
              </div>
            )}

            {/* Users List */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Users</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Unit
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      {!isGuest && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.username}>
                        <td className="px-6 py-4 whitespace-nowrap">{user.username}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{user.phone}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{user.unitNumber || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{user.role}</td>
                        {!isGuest && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => setEditUser(user)}
                              className="text-blue-600 hover:text-blue-900 mr-4"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user.username)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Edit User Modal */}
            {editUser && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
                  <h2 className="text-xl font-semibold mb-4">Edit User</h2>
                  <form onSubmit={handleUpdateUser} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Username</label>
                        <input
                          type="text"
                          value={editUser.username}
                          disabled
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-100"
                        />
                        <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                          type="password"
                          placeholder="Leave blank to keep current password"
                          onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                          type="text"
                          value={editUser.name}
                          onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                          type="email"
                          value={editUser.email}
                          onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                        <input
                          type="text"
                          value={editUser.phone}
                          onChange={(e) => setEditUser({ ...editUser, phone: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Unit Number</label>
                        <input
                          type="text"
                          value={editUser.unitNumber || ''}
                          onChange={(e) => setEditUser({ ...editUser, unitNumber: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Role</label>
                        <select
                          value={editUser.role}
                          onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                          <option value="treasurer">Treasurer</option>
                          <option value="secretary">Secretary</option>
                          <option value="chairperson">Chairperson</option>
                          <option value="committee_member">Committee Member</option>
                        </select>
                        {roleLimits[editUser.role] && (
                          <p className="text-xs text-gray-500 mt-1">
                            {users.filter(u => u.role === editUser.role).length} of {roleLimits[editUser.role]} {editUser.role}s
                            {editUser.role !== users.find(u => u.username === editUser.username)?.role && 
                              users.filter(u => u.role === editUser.role).length >= roleLimits[editUser.role] && (
                                <span className="text-red-500"> (Limit reached)</span>
                            )}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Primary Contact</label>
                        <select
                          value={editUser.primaryContact ? "true" : "false"}
                          onChange={(e) => setEditUser({ ...editUser, primaryContact: e.target.value === "true" })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        >
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        type="button"
                        onClick={() => setEditUser(null)}
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}