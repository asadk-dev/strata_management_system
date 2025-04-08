import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';

const Finance = () => {
  const { user, logout } = useAuth();
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [levies, setLevies] = useState([]);
  const [transactionHistory, setTransactionHistory] = useState([]);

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
      
      // Fetch actual finance data from the JSON file
      const financeResponse = await fetch('/api/finance', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      });
      
      if (!financeResponse.ok) {
        throw new Error('Failed to fetch finance data');
      }
      
      const financeData = await financeResponse.json();
      
      // Set the finance data from the actual JSON
      setFinanceData(financeData);
      
      // Generate transaction history from finance data
      const transactions = [];
      
      // Add transactions from Capital Works Fund if admin user with funds data
      if (financeData.funds && financeData.funds.capitalWorks && financeData.funds.capitalWorks.transactions) {
        financeData.funds.capitalWorks.transactions.forEach(tx => {
          transactions.push({
            id: tx.id,
            date: tx.date,
            type: tx.type,
            description: tx.description,
            amount: tx.amount,
            status: 'completed',
            unitNumber: tx.unitNumber,
            chargedTo: tx.chargedTo
          });
        });
      }
      
      // Add transactions from Administration Fund if admin user with funds data
      if (financeData.funds && financeData.funds.administration && financeData.funds.administration.transactions) {
        financeData.funds.administration.transactions.forEach(tx => {
          transactions.push({
            id: tx.id,
            date: tx.date,
            type: tx.type,
            description: tx.description,
            amount: tx.amount,
            status: 'completed',
            unitNumber: tx.unitNumber,
            chargedTo: tx.chargedTo
          });
        });
      }
      
      // Sort transactions by date (newest first)
      transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTransactionHistory(transactions);
      
      // Fetch levies directly from levies.json
      const leviesResponse = await fetch('/api/levies', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      });
      
      if (!leviesResponse.ok) {
        throw new Error('Failed to fetch levies data');
      }
      
      const leviesData = await leviesResponse.json();
      setLevies(leviesData);
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data: ' + err.message);
      setLoading(false);
    }
  };

  const handleTransaction = async (type) => {
    try {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        setError('Please enter a valid amount');
        return;
      }

      const response = await fetch('/api/finance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ amount: numAmount, type })
      });

      if (!response.ok) throw new Error('Transaction failed');
      const data = await response.json();
      
      setFinanceData(prev => ({
        ...prev,
        balance: data.balance
      }));
      
      setShowDepositModal(false);
      setAmount('');
      loadAllData(); // Reload data after transaction
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePayLevy = async (levyId) => {
    try {
      const response = await fetch('/api/levies', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ levyId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Payment failed');
      }

      loadAllData(); // Reload all data after payment
    } catch (err) {
      setError(err.message);
    }
  };

  // Charged Levies Section for Admins
  const renderChargedLevies = () => {
    // Filter and sort levies for admin view
    const sortedLevies = levies
      .filter(levy => levy.status !== 'paid')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">All Charged Levies</h2>
        <div className="space-y-4">
          {sortedLevies.length > 0 ? (
            sortedLevies.map(levy => (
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
            <p className="text-gray-500 text-center">No charged levies found</p>
          )}
        </div>
      </div>
    );
  };

  // Pending Levies Section for Users
  const renderPendingLevies = () => {
    // Filter levies for current user with comprehensive logic
    const userLevies = levies
      .filter(levy => {
        const isPending = levy.status === 'pending';
        const isUnitPrimaryContact = user && levy.chargedTo === user.username;
        const isUserUnit = user && user.unitNumber && levy.unitNumber === user.unitNumber;
        
        return isPending && (isUnitPrimaryContact || isUserUnit);
      })
      .sort((a, b) => {
        // Use dueDate for sorting if available, otherwise fallback to createdAt
        const dateA = a.dueDate ? new Date(a.dueDate) : new Date(a.createdAt || Date.now());
        const dateB = b.dueDate ? new Date(b.dueDate) : new Date(b.createdAt || Date.now());
        return dateA - dateB;
      });

    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Pending Levies</h2>
        <div className="space-y-4">
          {userLevies.length > 0 ? (
            userLevies.map(levy => (
              <div key={levy.id} className="border-b pb-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold">
                      {levy.title || 'Maintenance Levy'} 
                      <span className="text-sm text-gray-500 ml-2">Unit {levy.unitNumber}</span>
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
                    <span className="text-lg font-semibold">${levy.amount.toFixed(2)}</span>
                    <button
                      onClick={() => handlePayLevy(levy.id)}
                      className="block mt-2 bg-green-600 text-white px-4 py-1 rounded-md hover:bg-green-700 text-sm"
                    >
                      Pay Now
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center">No pending levies</p>
          )}
        </div>
      </div>
    );
  };
  
  // Render sections based on user role
  const renderFinanceSections = () => {
    if (!financeData) return null;

    // Check if data has the admin structure (with funds property)
    const isAdminData = financeData?.funds && 
                        financeData.funds.capitalWorks && 
                        financeData.funds.administration;
    
    const adminView = (
      <div>
        {renderChargedLevies()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Capital Works Fund */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Capital Works Fund</h2>
            <p className="text-2xl font-bold text-green-600 mb-4">
              ${isAdminData ? financeData.funds.capitalWorks.balance.toFixed(2) : '0.00'}
            </p>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
              {isAdminData && financeData.funds.capitalWorks.transactions.length > 0 ? (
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
              ${isAdminData ? financeData.funds.administration.balance.toFixed(2) : '0.00'}
            </p>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
              {isAdminData && financeData.funds.administration.transactions.length > 0 ? (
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

    const userView = (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          {renderPendingLevies()}
        </div>
        <div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Your Balance</h2>
            <p className="text-3xl font-bold text-blue-600">
              ${financeData.balance ? financeData.balance.toFixed(2) : '0.00'}
            </p>
            <div className="mt-4 space-x-2">
              <button
                onClick={() => setShowDepositModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Deposit/Withdraw
              </button>
            </div>
          </div>
        </div>
      </div>
    );

    return user?.role === 'admin' ? adminView : userView;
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
      </div>
    );
  };

  return renderContent();
};

const FinancePage = () => {
  return (
    <ProtectedRoute>
      <Finance />
    </ProtectedRoute>
  );
};

export default FinancePage;
