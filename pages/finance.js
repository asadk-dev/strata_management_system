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
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [levies, setLevies] = useState([]);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchFinanceData();
    if (user) {
      fetchLeviesData();
    }
  }, [user]);

  const fetchFinanceData = async () => {
    try {
      const response = await fetch('/api/finance', {
        headers: {
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch finance data');
      const data = await response.json();
      setFinanceData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeviesData = async () => {
    try {
      const response = await fetch('/api/levies', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch levies');
      }

      const data = await response.json();
      setLevies(data);
      
      // Process levies for transaction history
      const history = data.map(levy => ({
        id: levy.id,
        date: levy.paymentDetails?.paidAt || levy.createdAt,
        type: levy.status === 'paid' ? 'Payment' : 'Charge',
        description: levy.title,
        amount: levy.amount,
        status: levy.status,
        unitNumber: levy.unitNumber,
        chargedTo: levy.chargedTo
      })).sort((a, b) => new Date(b.date) - new Date(a.date));
      
      setTransactionHistory(history);
    } catch (err) {
      setError(err.message);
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
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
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
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        },
        body: JSON.stringify({ levyId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Payment failed');
      }

      // Refresh data after successful payment
      await fetchFinanceData();
      await fetchLeviesData();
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
        const isUnitPrimaryContact = levy.chargedTo === user.username;
        const isUserUnit = levy.unitNumber === user.unitNumber;
        
        return isPending && (isUnitPrimaryContact || isUserUnit);
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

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
    return user.role === 'admin' ? (
      <div>
        {renderChargedLevies()}
        {/* Funds Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Capital Works Fund</h2>
            <p className="text-3xl font-bold text-blue-600">
              ${financeData.funds.capitalWorks.balance.toFixed(2)}
            </p>
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Recent Transactions</h3>
              <div className="max-h-60 overflow-y-auto">
                {financeData.funds.capitalWorks.transactions.map(transaction => (
                  <div key={transaction.id} className="border-b py-2">
                    <div className="flex justify-between">
                      <span>{transaction.description}</span>
                      <span className={transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.type === 'credit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(transaction.date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Administration Fund</h2>
            <p className="text-3xl font-bold text-blue-600">
              ${financeData.funds.administration.balance.toFixed(2)}
            </p>
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Recent Transactions</h3>
              <div className="max-h-60 overflow-y-auto">
                {financeData.funds.administration.transactions.map(transaction => (
                  <div key={transaction.id} className="border-b py-2">
                    <div className="flex justify-between">
                      <span>{transaction.description}</span>
                      <span className={transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.type === 'credit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(transaction.date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          {renderPendingLevies()}
        </div>
        <div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Your Balance</h2>
            <p className="text-3xl font-bold text-blue-600">
              ${financeData.balance.toFixed(2)}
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
  };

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
          <div className="flex justify-between mb-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-md ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-md ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Transaction History
            </button>
          </div>
          {activeTab === 'overview' && renderFinanceSections()}
          {activeTab === 'history' && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-2">Date</th>
                      <th className="px-4 py-2">Type</th>
                      <th className="px-4 py-2">Description</th>
                      <th className="px-4 py-2">Amount</th>
                      <th className="px-4 py-2">Status</th>
                      {user?.role === 'admin' && (
                        <>
                          <th className="px-4 py-2">Unit</th>
                          <th className="px-4 py-2">User</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {transactionHistory.map((transaction) => (
                      <tr key={transaction.id} className="border-t">
                        <td className="px-4 py-2">{new Date(transaction.date).toLocaleDateString()}</td>
                        <td className="px-4 py-2">{transaction.type}</td>
                        <td className="px-4 py-2">{transaction.description}</td>
                        <td className="px-4 py-2">${transaction.amount}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded ${
                            transaction.status === 'paid' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                          </span>
                        </td>
                        {user?.role === 'admin' && (
                          <>
                            <td className="px-4 py-2">{transaction.unitNumber}</td>
                            <td className="px-4 py-2">{transaction.chargedTo}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Management Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Manage User Account: {selectedUser}</h2>
            <div className="mb-4">
              <h3 className="font-semibold mb-2">Current Balance: ${financeData.userBalances[selectedUser].balance.toFixed(2)}</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Pending Levies</h4>
                  {financeData.userBalances[selectedUser].levies
                    .filter(levy => levy.status === 'pending')
                    .map(levy => (
                      <div key={levy.id} className="border-b pb-2 mb-2">
                        <p>{levy.description}</p>
                        <p className="text-sm text-gray-600">Amount: ${levy.amount.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">Due: {new Date(levy.dueDate).toLocaleDateString()}</p>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowUserModal(false);
                  setSelectedUser(null);
                }}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDepositModal(false)}
                className="px-4 py-2 border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleTransaction('deposit')}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Deposit
              </button>
              <button
                onClick={() => handleTransaction('withdraw')}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function FinancePage() {
  return (
    <ProtectedRoute>
      <Finance />
    </ProtectedRoute>
  );
}
