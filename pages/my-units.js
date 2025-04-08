import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut, FiHome } from 'react-icons/fi';
import ProtectedRoute from '../components/ProtectedRoute';

const MyUnits = () => {
  const { user, logout } = useAuth();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load user's units
    loadMyUnits();
  }, []);

  // Helper to get auth header for API requests
  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  const loadMyUnits = async () => {
    try {
      setLoading(true);
      
      // Fetch user's units data
      const unitsResponse = await fetch('/api/units?action=my-units', {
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
      
      setLoading(false);
    } catch (err) {
      console.error('Error loading units:', err);
      setError('Failed to load units: ' + err.message);
      setLoading(false);
    }
  };

  // Render the component content based on loading state
  const renderContent = () => {
    if (loading) return <div className="text-center p-4">Loading...</div>;
    if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

    return (
      <div className="min-h-screen bg-gray-100">
        <Head>
          <title>My Units - Strata Management</title>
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
            <h1 className="text-3xl font-bold mb-6">My Units</h1>
            
            {units.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {units.map(unit => (
                  <div key={unit.unitNumber} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-blue-600 text-white px-4 py-3">
                      <h2 className="text-xl font-semibold flex items-center">
                        <FiHome className="mr-2" /> Unit {unit.unitNumber}
                      </h2>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-gray-600">Floor</div>
                        <div className="font-medium">{unit.floor}</div>
                        
                        <div className="text-gray-600">Size</div>
                        <div className="font-medium">{unit.size} m²</div>
                        
                        <div className="text-gray-600">Bedrooms</div>
                        <div className="font-medium">{unit.bedrooms}</div>
                        
                        <div className="text-gray-600">Bathrooms</div>
                        <div className="font-medium">{unit.bathrooms}</div>
                        
                        <div className="text-gray-600">Car Spaces</div>
                        <div className="font-medium">{unit.carSpaces}</div>
                      </div>
                      
                      <div className="mt-6 flex flex-col space-y-2">
                        <Link 
                          href={`/maintenance?unit=${unit.unitNumber}`}
                          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-center"
                        >
                          Maintenance Requests
                        </Link>
                        <Link 
                          href="/finance"
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-center"
                        >
                          View Levies
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-lg shadow-md text-center">
                <FiHome className="mx-auto text-gray-400 mb-4" size={48} />
                <h2 className="text-2xl font-semibold mb-2">No Units Found</h2>
                <p className="text-gray-600 mb-6">
                  You don't have any units assigned to you yet. Please contact the building administrator if you believe this is an error.
                </p>
                <Link href="/dashboard" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">
                  Return to Dashboard
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return renderContent();
};

const MyUnitsPage = () => {
  return (
    <ProtectedRoute>
      <MyUnits />
    </ProtectedRoute>
  );
};

export default MyUnitsPage;
