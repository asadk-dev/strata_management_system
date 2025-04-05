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

  useEffect(() => {
    // Load all data at once
    loadAllData();
  }, []);

  const loadAllData = () => {
    try {
      setLoading(true);
      
      // Hard-coded sample data for demonstration
      const sampleData = {
        "funds": {
          "capitalWorks": {
            "balance": 800,
            "transactions": [
              {
                "id": "levy_1",
                "description": "Levy payment for Leaking Tap Charge",
                "amount": 400,
                "type": "credit",
                "date": "2025-04-05T07:00:26.334Z",
                "unitNumber": "101",
                "chargedTo": "user1"
              },
              {
                "id": "levy_2",
                "description": "Levy payment for Paint Charge",
                "amount": 300,
                "type": "credit",
                "date": "2025-04-05T06:00:00.000Z",
                "unitNumber": "101",
                "chargedTo": "user1"
              },
              {
                "id": "levy_3",
                "description": "Levy payment for Test Charge",
                "amount": 100,
                "type": "credit",
                "date": "2025-04-05T07:30:00.000Z",
                "unitNumber": "101",
                "chargedTo": "user1"
              }
            ]
          },
          "administration": {
            "balance": 0,
            "transactions": []
          }
        },
        "userBalances": {
          "user1": {
            "balance": 1000,
            "levies": [
              {
                "id": "levy_1",
                "amount": 400,
                "status": "paid",
                "paidAt": "2025-04-05T07:00:26.334Z"
              },
              {
                "id": "levy_2",
                "amount": 300,
                "status": "paid",
                "paidAt": "2025-04-05T06:00:00.000Z"
              },
              {
                "id": "levy_3",
                "amount": 100,
                "status": "paid",
                "paidAt": "2025-04-05T07:30:00.000Z"
              },
              {
                "id": "levy_4",
                "amount": 200,
                "status": "pending",
                "dueDate": "2025-05-01T00:00:00.000Z",
                "description": "Maintenance charge for new test request",
                "title": "New Test Charge"
              }
            ]
          },
          "admin": {
            "balance": 0,
            "levies": []
          },
          "sample": {
            "balance": 500,
            "levies": []
          }
        }
      };
      
      // Set the finance data
      setFinanceData(sampleData);
      
      // Generate transaction history
      const transactions = [];
      
      // Add transactions from Capital Works Fund
      if (sampleData.funds.capitalWorks.transactions) {
        sampleData.funds.capitalWorks.transactions.forEach(tx => {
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
      
      // Add transactions from Administration Fund
      if (sampleData.funds.administration.transactions) {
        sampleData.funds.administration.transactions.forEach(tx => {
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
      
      // Extract levy information
      const allLevies = [];
      
      // Process all user levies
      Object.keys(sampleData.userBalances).forEach(username => {
        const userLevies = sampleData.userBalances[username].levies || [];
        userLevies.forEach(levy => {
          allLevies.push({
            id: levy.id,
            amount: levy.amount,
            status: levy.status,
            paidAt: levy.paidAt,
            chargedTo: username,
            unitNumber: '101', // Default for demo
            description: levy.description || `Levy for ${username}`,
            dueDate: levy.dueDate || levy.paidAt || new Date().toISOString(),
            chargedBy: 'Admin' // Default value
          });
        });
      });
      
      setLevies(allLevies);
      setLoading(false);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load data: ' + err.message);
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
    if (!financeData) return null;

    const adminView = (
      <div>
        {renderChargedLevies()}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Capital Works Fund */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Capital Works Fund</h2>
            <p className="text-2xl font-bold text-green-600 mb-4">
              ${financeData.funds.capitalWorks.balance}
            </p>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
              {financeData.funds.capitalWorks.transactions.length > 0 ? (
                <div className="space-y-2">
                  {financeData.funds.capitalWorks.transactions.map(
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
              ${financeData.funds.administration.balance}
            </p>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Recent Transactions</h3>
              {financeData.funds.administration.transactions.length > 0 ? (
                <div className="space-y-2">
                  {financeData.funds.administration.transactions.map(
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
              ${financeData.userBalances[user.username]?.balance.toFixed(2) || '0.00'}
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
