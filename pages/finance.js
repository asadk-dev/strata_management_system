import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';
import { useRouter } from 'next/router';

const Finance = () => {
  const { user, logout } = useAuth();
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showAdminLevyModal, setShowAdminLevyModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [levies, setLevies] = useState([]);
  const [adminLevies, setAdminLevies] = useState([]);
  const [adminLevyType, setAdminLevyType] = useState('garbage');
  const [adminLevyAmount, setAdminLevyAmount] = useState('');
  const [adminLevyDescription, setAdminLevyDescription] = useState('');
  const [adminLevyFrequency, setAdminLevyFrequency] = useState('weekly');
  const [upcomingAdminLevies, setUpcomingAdminLevies] = useState([]);
  const [adminLeviesConfig, setAdminLeviesConfig] = useState([]);
  const [showUserLevyDetailsModal, setShowUserLevyDetailsModal] = useState(false);
  const [userLevyDetails, setUserLevyDetails] = useState([]);
  const [loadingUserLevyDetails, setLoadingUserLevyDetails] = useState(false);
  const router = useRouter();

  // Permission flags
  const canManageFinance = (user?.role === 'admin' || user?.role === 'treasurer') && user?.role !== 'guest';
  const isReadOnlyViewer = user?.role === 'committee_member' || user?.role === 'user' || user?.role === 'secretary' || user?.role === 'chairperson' || user?.role === 'guest';
  const canViewMaintenanceLevies = user?.role !== 'committee_member' && user?.role !== 'chairperson' && user?.role !== 'treasurer' && user?.role !== 'guest';
  const isGuest = user?.role === 'guest';

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!['admin', 'treasurer', 'committee_member', 'user', 'secretary', 'chairperson', 'guest'].includes(user.role)) {
      router.push('/dashboard');
      return;
    }
    loadAllData();
  }, [user]);

  if (!user || !['admin', 'treasurer', 'committee_member', 'user', 'secretary', 'chairperson', 'guest'].includes(user.role)) {
    return null;
  }

  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify({
        username: user.username,
        role: user.role,
        token: user.token
      }))}`,
      'Content-Type': 'application/json'
    };
  }; 
  
  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Log the auth token to verify it's being sent correctly
      console.log('Auth token present:', !!localStorage.getItem('authToken'));
      
      // Fetch finance data
      const financeResponse = await fetch('/api/finance', {
        headers: getAuthHeader()
      });
      if (!financeResponse.ok) {
        const errorData = await financeResponse.json();
        throw new Error(errorData.error || 'Failed to fetch finance data');
      }
      const financeData = await financeResponse.json();
      setFinanceData(financeData);
      
      // Fetch admin levies with explicit logging
      console.log('Fetching admin levies...');
      const adminLeviesRes = await fetch('/api/admin-levies', {
        headers: getAuthHeader()
      });
      
      console.log('Admin levies response status:', adminLeviesRes.status);
      const adminLeviesData = await adminLeviesRes.json();
      console.log('Admin levies data received:', adminLeviesData);
      setAdminLevies(adminLeviesData.adminLevies || []);
      
      // Fetch user's levies
      const leviesResponse = await fetch('/api/levies', {
        headers: getAuthHeader()
      });
      if (!leviesResponse.ok) {
        if (leviesResponse.status === 403) {
          // Only show error message for non-admin users
          if (!canManageFinance) {
            setError('Access denied. Please check your permissions.');
            return;
          }
        }
        const errorData = await leviesResponse.json();
        throw new Error(errorData.error || 'Failed to fetch levies');
      }
      const leviesData = await leviesResponse.json();
      setLevies(leviesData.levies || []);
      
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTransaction = async (type) => {
    try {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      // Get the current balance from financeData
      const currentBalance = financeData?.userBalance || 0;

      if (type === 'withdraw' && numAmount > currentBalance) {
        alert('Insufficient funds');
        return;
      }

      // Use the same auth header format that worked for the levy payment
      const authHeader = {
        'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
      };
      
      console.log('Sending transaction request with auth:', !!authHeader.Authorization);
      
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader
        },
        body: JSON.stringify({ 
          type,
          amount: numAmount,
          description: `${type === 'deposit' ? 'Deposit' : 'Withdrawal'} from account`,
          unitNumber: user.unitNumber
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `${type} failed`);
      }

      const data = await response.json();
      alert(`${type === 'deposit' ? 'Deposit' : 'Withdrawal'} successful!`);
      
      setShowDepositModal(false);
      setAmount('');
      loadAllData(); // Reload all data to get updated balance
    } catch (err) {
      console.error('Transaction error:', err);
      alert(err.message);
    }
  };

  const handlePayLevy = async (levyId) => {
    try {
      // Get auth token
      const authHeader = {
        'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
      };
      
      // Log the auth header for debugging
      console.log('Sending request with auth:', !!authHeader.Authorization);
      
      const response = await fetch('/api/levies', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader
        },
        body: JSON.stringify({
          id: levyId,
          action: 'pay'
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process payment');
      }
      
      const data = await response.json();
      // Handle successful payment
      alert('Payment successful!');
      loadAllData(); // Reload all data after payment
      
    } catch (error) {
      console.error('Payment error:', error);
      setError(error.message || 'An error occurred during payment');
      alert('Payment failed: ' + error.message);
    }
  };

  // Handle generating today's administration levies
  const handleGenerateTodayLevies = async () => {
    try {
      const response = await fetch('/api/admin-levies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          action: 'generate-today'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate administration levies');
      }

      const result = await response.json();
      if (result.generated > 0) {
        alert(`Successfully generated ${result.generated} administration levies.`);
      } else {
        alert('No administration levies were due to be generated today.');
      }

      loadAllData(); // Reload all data after generating levies
    } catch (err) {
      setError(err.message);
    }
  };
  
  // Handle viewing user admin levy details
  const handleViewUserLevyDetails = async () => {
    try {
      setLoadingUserLevyDetails(true);
      setShowUserLevyDetailsModal(true);
      
      const response = await fetch('/api/admin-levies?action=user-details', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch user levy details');
      }

      const result = await response.json();
      setUserLevyDetails(result.userDetails || []);
      
    } catch (err) {
      console.error('Error fetching user levy details:', err);
      setError(err.message);
    } finally {
      setLoadingUserLevyDetails(false);
    }
  };
  
  // Handle creating or updating admin levy configuration
  const handleCreateAdminLevy = async () => {
    try {
      // Validate inputs
      const amount = parseFloat(adminLevyAmount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
      }
      
      if (!adminLevyType) {
        alert('Please select a levy type');
        return;
      }
      
      // Check if we're editing an existing levy or creating a new one
      const isEditing = adminLeviesConfig.some(levy => levy.id === adminLevyType);
      
      if (isEditing) {
        // Update existing levy
        const updates = {
          amount,
          description: adminLevyDescription,
          frequency: adminLevyFrequency
        };
        
        const response = await fetch('/api/admin-levies', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader()
          },
          body: JSON.stringify({
            action: 'update-config',
            levyId: adminLevyType,
            updates
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update administration levy');
        }
        
        alert('Administration levy updated successfully');
      } else {
        // Create new levy
        const response = await fetch('/api/admin-levies', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader()
          },
          body: JSON.stringify({
            action: 'create-config',
            levy: {
              id: adminLevyType,
              title: adminLevyType.charAt(0).toUpperCase() + adminLevyType.slice(1).replace('_', ' '),
              amount,
              description: adminLevyDescription,
              frequency: adminLevyFrequency,
              enabled: true
            }
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create administration levy');
        }
        
        alert('Administration levy created successfully');
      }
      
      // Reset form and close modal
      setShowAdminLevyModal(false);
      setAdminLevyType('garbage');
      setAdminLevyAmount('');
      setAdminLevyDescription('');
      setAdminLevyFrequency('weekly');
      
      // Reload data to reflect changes
      loadAllData();
    } catch (err) {
      console.error('Error creating/updating admin levy:', err);
      setError(err.message);
    }
  };
  
  // Handle updating admin levy configuration
  const handleUpdateAdminLevyConfig = async (levyId, updates) => {
    try {
      const response = await fetch('/api/admin-levies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          action: 'update-config',
          levyId,
          updates
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update administration levy configuration');
      }

      loadAllData(); // Reload all data after updating config
    } catch (err) {
      setError(err.message);
    }
  };

  const renderChargedLevies = () => {
    // Filter and sort levies for admin view - only maintenance levies
    const maintenanceLevies = levies
      .filter(levy => levy.status === 'pending' && levy.maintenanceId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
    // Filter and sort administration levies
    const adminLevies = levies
      .filter(levy => levy.status === 'pending' && !levy.maintenanceId && levy.category === 'administration')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
    return (
      <div className="space-y-6">
        {/* Maintenance Levies */}
        {canViewMaintenanceLevies && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Maintenance Levies</h2>
            <div className="space-y-4">
              {maintenanceLevies.length > 0 ? (
                maintenanceLevies.map(levy => (
                  <div key={levy.id} className="border-b pb-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">
                          Unit {levy.unitNumber} | Charged to: {levy.chargedTo}
                        </h3>
                        <p className="text-sm text-gray-600">{levy.description}</p>
                        <p className="text-sm text-gray-500">
                          Created: {new Date(levy.createdAt).toLocaleDateString()}
                          {' | '}
                          Due: {new Date(levy.dueDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Charged By: {levy.chargedBy}
                          {levy.maintenanceId && ` | Maintenance ID: ${levy.maintenanceId}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${levy.status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                          ${levy.amount.toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-500">Status: {levy.status}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center">No maintenance levies found</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderUpcomingAdminLevies = () => {
    // Ensure we have an array to work with
    const leviesArray = Array.isArray(upcomingAdminLevies) ? upcomingAdminLevies : 
                       (upcomingAdminLevies?.levies || []);
    
    // Get the user's unit count from financeData
    const unitCount = financeData?.unitCount || 1;

    // For admin/treasurer, show all users' levies
    // For regular users, filter levies specifically for their unit
    const userLevies = canManageFinance ? 
      leviesArray.flatMap(user => user.levies || []) :
      leviesArray
        .filter(userData => 
          userData.username === user.username || 
          userData.unitNumber === user.unitNumber
        )
        .flatMap(userData => {
          // Ensure we have valid levies and map them with user-specific data
          const levies = userData.levies || [];
          return levies.map(levy => ({
            ...levy,
            userAmount: (typeof levy.amount === 'number' ? levy.amount : 0) * unitCount
          }));
        });
    
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">
          {canManageFinance ? 'All Upcoming Administration Charges' : 'Your Upcoming Administration Charges'}
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          {canManageFinance 
            ? 'These are the scheduled administration charges that will be automatically applied to all units.'
            : 'These are the scheduled administration charges that will be automatically applied to your account.'}
        </p>

        {userLevies.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-100">
                <tr>
                  {canManageFinance && (
                    <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Unit</th>
                  )}
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Description</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Base Amount</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Units Owned</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Total Amount</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Next Due Date</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray_700">Frequency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {userLevies.map(levy => (
                  <tr key={levy.id} className="hover:bg-gray-50">
                    {canManageFinance && (
                      <td className="py-3 px-4">
                        {levy.unitNumber}
                      </td>
                    )}
                    <td className="py-3 px-4">
                      <div className="font-medium">{levy.title || 'Untitled Levy'}</div>
                      <div className="text-xs text-gray-500">{levy.description || 'No description'}</div>
                    </td>
                    <td className="py-3 px-4 font-medium">
                      ${(typeof levy.amount === 'number' ? levy.amount : 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      {unitCount}
                    </td>
                    <td className="py-3 px-4 font-medium text-red-600">
                      ${((typeof levy.amount === 'number' ? levy.amount : 0) * unitCount).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      {levy.nextDueDate ? new Date(levy.nextDueDate).toLocaleDateString() : 'Not set'}
                    </td>
                    <td className="py-3 px-4 capitalize">
                      {levy.frequency || 'Not set'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={canManageFinance ? 7 : 6} className="py-3 px-4">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        Total Units: {unitCount}
                      </div>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center">No upcoming administration charges</p>
        )}
      </div>
    );
  };

  const renderPendingLevies = () => {
    const userLevies = levies.filter(levy => 
      levy.status === 'pending' && 
      (levy.chargedTo === user.username || levy.unitNumber === user.unitNumber)
    );
  
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Pending Levies</h2>
        {userLevies.length > 0 ? (
          userLevies.map(levy => (
            <div key={levy.id} className="border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{levy.title}</h3>
                  <p className="text-sm text-gray-600">{levy.description}</p>
                  <p className="text-sm text-gray-500">
                    Due: {new Date(levy.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${levy.amount.toFixed(2)}</p>
                  {!isGuest && (
                    <button
                      onClick={() => handlePayLevy(levy.id)}
                      className="bg-green-600 text-white px-4 py-1 rounded-md hover:bg-green-700 text-sm"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-center">No pending levies</p>
        )}
      </div>
    );
  };
  
  const renderUserBalanceSection = () => {
    // Get the user's balance from financeData and ensure it's a number
    const userBalance = Number(financeData?.userBalances?.[user.username]?.balance) || 0;
    
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Your Balance</h2>
        <p className="text-3xl font-bold text-blue-600">
          ${userBalance.toFixed(2)}
        </p>
        {!isGuest && (
          <div className="mt-4">
            <button
              onClick={() => setShowDepositModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Deposit/Withdraw
            </button>
          </div>
        )}
      </div>
    );
  };

  // Admin Levy Configuration Section
  const renderAdminLevyConfigSection = () => {
    // Show this section only to admin/treasurer (committee members view finances but don't configure)

    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Administration Levy Configuration</h2>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Configure the automatic administration levies that will be charged to all units. 
          These levies will be automatically generated based on their frequency.
        </p>

        {adminLevies.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Title</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Description</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Frequency</th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {adminLevies.map(levy => (
                  <tr key={levy.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 capitalize">
                      {levy.title}
                    </td>
                    <td className="py-3 px-4">
                      {levy.description}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      ${levy.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 capitalize">
                      {levy.frequency}
                    </td>
                    <td className="py-3 px-4">
                      {/* Edit button only for admin/treasurer */}
                      {canManageFinance && (
                         <button 
                           onClick={() => {
                             // Set the form values for editing
                             setAdminLevyType(levy.id);
                             setAdminLevyAmount(levy.amount.toString());
                             setAdminLevyDescription(levy.description || '');
                             setAdminLevyFrequency(levy.frequency);
                             setShowAdminLevyModal(true);
                           }}
                           className="text-blue-600 hover:text-blue-800 mr-2"
                          >
                           Edit
                         </button>
                       )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center">No administration levy configurations found</p>
        )}
        
        {/* Add New Button - only for admin/treasurer */}
        {canManageFinance && (
             <div className="mt-4">
                 <button
                     onClick={() => setShowAdminLevyModal(true)} // Assuming modal opens blank for create
                     className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                 >
                     Create New Admin Levy
                 </button>
             </div>
         )}
      </div>
    );
  };

  // Render sections based on user role
  const renderFinanceSections = () => {
    if (loading) return <div className="text-center p-4">Loading...</div>;
    if (error) return <div className="text-red-500 text-center p-4">{error}</div>;
    if (!financeData) return <div className="text-center p-4">No finance data available</div>;

    // Regular user view
    if (user.role === 'user') {
      return (
        <div>
          {/* Show upcoming administration levies at the top */}
          {renderUpcomingAdminLevies()}
          
          {/* User's Balance and Pending Levies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Pending Levies - Left Side */}
            <div>
              {renderPendingLevies()}
            </div>

            {/* User's Balance - Right Side */}
            <div>
              {renderUserBalanceSection()}
            </div>
          </div>
        </div>
      );
    }

    // Admin view
    if (canManageFinance) {
      return (
        <div>
          {/* Admin Levy Configuration Section */}
          {renderAdminLevyConfigSection()}
          
          {/* Charged Levies Section */}
          {renderChargedLevies()}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Capital Works Fund */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Capital Works Fund</h2>
              <p className="text-2xl font-bold text-green-600 mb-4">
                ${financeData.funds?.capitalWorks?.balance?.toFixed(2) || '0.00'}
              </p>
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
                {financeData.funds?.capitalWorks?.transactions?.length > 0 ? (
                  <div className="space-y-2">
                    {financeData.funds.capitalWorks.transactions.slice(0, 5).map(
                      (transaction) => (
                        <div
                          key={transaction.id}
                          className="flex justify-between items-center py-2 border-b"
                        >
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(transaction.date).toLocaleDateString()}
                            </p>
                          </div>
                          <p
                            className={`font-semibold ${transaction.type === 'credit'
                              ? 'text-green-600'
                              : 'text-red-600'}`}
                          >
                            {transaction.type === 'credit' ? '+' : '-'}
                            ${transaction.amount}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">No recent transactions</p>
                )}
              </div>
            </div>

            {/* Administration Fund */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Administration Fund</h2>
              <p className="text-2xl font-bold text-green-600 mb-4">
                ${financeData.funds?.administration?.balance?.toFixed(2) || '0.00'}
              </p>
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
                {financeData.funds?.administration?.transactions?.length > 0 ? (
                  <div className="space-y-2">
                    {financeData.funds.administration.transactions.slice(0, 5).map(
                      (transaction) => (
                        <div
                          key={transaction.id}
                          className="flex justify-between items-center py-2 border-b"
                        >
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(transaction.date).toLocaleDateString()}
                            </p>
                          </div>
                          <p
                            className={`font-semibold ${transaction.type === 'credit'
                              ? 'text-green-600'
                              : 'text-red-600'}`}
                          >
                            {transaction.type === 'credit' ? '+' : '-'}
                            ${transaction.amount}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">No recent transactions</p>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Committee member view
    return (
      <div>
        {/* Committee members see the same fund balances/transactions as admin/treasurer */} 
        {/* Charged Levies Section (view only) */}
        {renderChargedLevies()} 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Capital Works Fund</h2>
            <p className="text-2xl font-bold text-green-600 mb-4">
              ${financeData.funds?.capitalWorks?.balance?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Administration Fund</h2>
            <p className="text-2xl font-bold text-green-600 mb-4">
              ${financeData.funds?.administration?.balance?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Render the component content based on loading state
  const renderContent = () => {
    if (loading) return <div className="text-center p-4">Loading...</div>;
    if (error) return <div className="text-red-500 text-center p-4">{error}</div>;
    if (!financeData) return <div className="text-center p-4">No finance data available</div>;

    return (
      <div className="min-h-screen bg-gray-100">
        <Head>
          <title>Finance - Strata Management</title>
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
            <h1 className="text-3xl font-bold mb-6">Finance Management</h1>
            {renderFinanceSections()}
          </div>
        </div>

        {/* Deposit/Withdraw Modal */}
        {showDepositModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">Deposit/Withdraw Funds</h2>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border rounded-md"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="flex space-x-2 mt-4">
                <button
                  onClick={() => handleTransaction('deposit')}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Deposit
                </button>
                <button
                  onClick={() => handleTransaction('withdraw')}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                >
                  Withdraw
                </button>
              </div>
              <button
                onClick={() => {
                  setShowDepositModal(false);
                  setAmount('');
                }}
                className="w-full mt-4 px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Administration Levy Modal - Show only if can manage finance */}
        {canManageFinance && showAdminLevyModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">
                {adminLeviesConfig.some(levy => levy.id === adminLevyType) ? 'Update Administration Levy' : 'Create Administration Levy'}
              </h2>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Type
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={adminLevyType}
                  onChange={(e) => setAdminLevyType(e.target.value)}
                  required
                >
                  <option value="garbage">Garbage Collection</option>
                  <option value="cleaning">Common Areas Cleaning</option>
                  <option value="water">Water Bill</option>
                  <option value="electricity">Electricity Bill</option>
                  <option value="gas">Gas Bill</option>
                  <option value="repairs">Common Areas Repairs</option>
                  <option value="fire_safety">Fire Safety Inspection</option>
                  <option value="admin">Admin Strata Costs</option>
                  <option value="insurance">Insurance</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border rounded-md"
                  value={adminLevyAmount}
                  onChange={(e) => setAdminLevyAmount(e.target.value)}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Description (Optional)
                </label>
                <textarea
                  className="w-full px-3 py-2 border rounded-md"
                  value={adminLevyDescription}
                  onChange={(e) => setAdminLevyDescription(e.target.value)}
                  rows="2"
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Frequency
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={adminLevyFrequency}
                  onChange={(e) => setAdminLevyFrequency(e.target.value)}
                  required
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="biannually">Biannually</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              
              <div className="flex space-x-2 mt-6">
                <button
                  onClick={handleCreateAdminLevy}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  {adminLeviesConfig.some(levy => levy.id === adminLevyType) ? 'Update Levy' : 'Create Levy'}
                </button>
                <button
                  onClick={() => {
                    setShowAdminLevyModal(false);
                    setAdminLevyType('garbage');
                    setAdminLevyAmount('');
                    setAdminLevyDescription('');
                    setAdminLevyFrequency('weekly');
                  }}
                  className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* User Admin Levy Details Modal */}
        {showUserLevyDetailsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-auto">
            <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">User Administration Levy Details</h2>
                <button
                  onClick={() => setShowUserLevyDetailsModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
              
              {loadingUserLevyDetails ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : userLevyDetails.length > 0 ? (
                <div className="space-y-6">
                  {userLevyDetails.map(userDetail => (
                    <div key={userDetail.username} className="border rounded-lg p-4">
                      <h3 className="text-lg font-semibold mb-2">
                        {userDetail.username} - {userDetail.unitCount} Unit{userDetail.unitCount !== 1 ? 's' : ''}
                      </h3>
                      
                      <div className="overflow-x-auto mt-3">
                        <table className="min-w-full bg-white">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Levy Type</th>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Description</th>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Unit Number</th>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Amount</th>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Next Due Date</th>
                              <th className="py-2 px-3 text-left text-xs font-semibold text-gray-700">Frequency</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {userDetail.levies.sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate)).map(levy => (
                              <tr key={levy.id} className="hover:bg-gray-50">
                                <td className="py-2 px-3 text-sm">{levy.title}</td>
                                <td className="py-2 px-3 text-sm text-gray-600">{levy.description}</td>
                                <td className="py-2 px-3 text-sm">{levy.unitNumber}</td>
                                <td className="py-2 px-3 text-sm font-medium">
                                  ${typeof levy.amount === 'number' ? levy.amount.toFixed(2) : '0.00'}
                                </td>
                                <td className="py-2 px-3 text-sm">
                                  {levy.nextDueDate ? new Date(levy.nextDueDate).toLocaleDateString() : 'Not set'}
                                </td>
                                <td className="py-2 px-3 text-sm capitalize">{levy.frequency || 'Not set'}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-gray-50">
                            <tr>
                              <td colSpan="3" className="py-3 px-4">
                                <div className="text-sm text-gray-600">
                                  Total Units: {userDetail.unitCount}
                                </div>
                              </td>
                              <td colSpan="3" className="py-3 px-4">
                                <div className="text-sm font-semibold text-red-600">
                                  Total Amount: ${userDetail.totalAmount.toFixed(2)}
                                </div>
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No upcoming administration levies found for any users.</p>
              )}
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowUserLevyDetailsModal(false)}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300"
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

  return renderContent();
};

const FinancePage = () => {
  return (
    <ProtectedRoute allowedRoles={['admin', 'treasurer', 'committee_member', 'user', 'secretary', 'chairperson', 'guest']}>
      <Finance />
    </ProtectedRoute>
  );
};

export default FinancePage;
