import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

const Finance = () => {
  const { user } = useAuth();
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    fetchFinanceData();
  }, []);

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
      const response = await fetch('/api/finance/levy', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        },
        body: JSON.stringify({ levyId })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Payment failed');
      }
      
      await fetchFinanceData(); // Refresh data after payment
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;
  if (!financeData) return <div className="text-center p-4">No finance data available</div>;

  return (
    <div className="min-h-screen">
      <Head>
        <title>Finance Management - Building Management</title>
        <meta name="description" content="Manage your finances and payments" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">
          Start Building Management
        </Link>
      </header>

      <main className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6">Finance Management</h1>

          {user?.role === 'admin' ? (
            // Admin View
            <div className="space-y-6">
              {/* User Management Section */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">User Accounts</h2>
                <div className="space-y-4">
                  {Object.entries(financeData.userBalances).map(([username, userData]) => (
                    <div key={username} className="border-b pb-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{username}</h3>
                          <p className="text-sm text-gray-500">
                            Balance: ${userData.balance.toFixed(2)}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedUser(username);
                            setShowUserModal(true);
                          }}
                          className="bg-blue-600 text-white px-4 py-1 rounded-md hover:bg-blue-700 text-sm"
                        >
                          Manage Account
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Charged Levies Section */}
              <div className="bg-white p-6 rounded-lg shadow-md mb-6">
                <h2 className="text-xl font-semibold mb-4">All Charged Levies</h2>
                <div className="space-y-4">
                  {Object.entries(financeData.userBalances || {}).flatMap(([username, userData]) =>
                    (userData.levies || []).map(levy => (
                      <div key={levy.id} className="border-b pb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{username}</h3>
                            <p className="text-sm text-gray-600">{levy.description}</p>
                            <p className="text-sm text-gray-500">
                              Due: {new Date(levy.dueDate).toLocaleDateString()}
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
                  )}
                  {!Object.values(financeData.userBalances || {}).some(userData => (userData.levies || []).length > 0) && (
                    <p className="text-gray-500 text-center">No charged levies found</p>
                  )}
                </div>
              </div>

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
            // User View
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Pending Levies</h2>
                <div className="space-y-4">
                  {(financeData.userBalances?.[user.username]?.levies || [])
                    .filter(levy => levy.status === 'pending')
                    .map(levy => (
                      <div key={levy.id} className="border-b pb-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold">{levy.title}</h3>
                            <p className="text-sm text-gray-600">{levy.description}</p>
                            <p className="text-sm text-gray-500">
                              Due: {new Date(levy.dueDate).toLocaleDateString()}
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
                    ))}
                  {!(financeData.userBalances?.[user.username]?.levies || []).some(levy => levy.status === 'pending') && (
                    <p className="text-gray-500 text-center">No pending levies</p>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>
      </main>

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
