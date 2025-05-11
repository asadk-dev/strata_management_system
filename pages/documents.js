import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';
import { useRouter } from 'next/router';

const Documents = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [units, setUnits] = useState([]);
  const [newDocument, setNewDocument] = useState({
    title: '',
    type: user?.role === 'treasurer' ? 'financial' : 'general',
    unitNumber: '',
    file: null
  });

  useEffect(() => {
    fetchDocuments();
    fetchUnits();
  }, []);

  const getAuthHeader = () => {
    if (!user) return {};
    return {
      'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
    };
  };

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents', {
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to fetch documents');
      const data = await response.json();
      setDocuments(data.documents || []); // Access documents array from response
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnits = async () => {
    try {
      let url = '/api/units';
      // Only admin/secretary can fetch all units, others fetch their own
      if (!(user?.role === 'admin' || user?.role === 'secretary')) {
        url = '/api/units?action=my-units';
      }
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${btoa(JSON.stringify(user))}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch units');
      const data = await response.json();
      setUnits(data.units || []);
    } catch (err) {
      console.error('Error fetching units:', err);
      setUnits([]); // fallback to empty array so dropdown still works
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError(null);

    if (!newDocument.file) {
      setUploadError('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', newDocument.file);
    formData.append('title', newDocument.title);
    formData.append('type', newDocument.type);
    formData.append('unitNumber', newDocument.unitNumber || 'all');
    formData.append('uploadedBy', user.username);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData
      });

      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Unexpected response: ${text}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload document');
      }

      // Update documents list with new document
      setDocuments(prev => [...prev, data.document]);
      setShowUploadModal(false);
      setNewDocument({
        title: '',
        type: user?.role === 'treasurer' ? 'financial' : 'general',
        unitNumber: '',
        file: null
      });
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.message);
    }
  };

  const handleDelete = async (id) => {
    const document = documents.find(doc => doc.id === id);
    if (!document) {
      setError('Document not found');
      return;
    }

    // Check if user has permission to delete this type of document
    const canDelete = user.role === 'admin' || 
      (user.role === 'secretary' && document.type === 'general') ||
      (user.role === 'treasurer' && document.type === 'financial');

    if (!canDelete) {
      setError('You do not have permission to delete this type of document');
      return;
    }

    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        // Display the specific error message from the API
        setError(data.error || 'Failed to delete document');
        return;
      }
      
      setDocuments(documents.filter(doc => doc.id !== id));
      setError(null);
    } catch (err) {
      console.error('Error deleting document:', err);
      setError('An error occurred while deleting the document. Please try again.');
    }
  };

  // Define accessible document types based on role
  const getAccessibleTypes = () => {
    if (!user) return [];
    switch (user.role) {
      case 'admin':
        return ['general', 'financial'];
      case 'treasurer':
        return ['financial'];
      case 'secretary':
        return ['general'];
      case 'committee_member':
        return ['general', 'financial'];
      case 'chairperson':
        return ['general'];
      case 'user':
        return ['general', 'financial'];
      case 'guest':
        return ['general', 'financial'];
      default:
        return [];
    }
  };
  const accessibleTypes = getAccessibleTypes();

  // Filter documents based on selected type AND user role permissions
  const filteredDocuments = documents.filter(doc => {
    if (!user) return false;
    
    console.log(`Checking document: ${doc.title}, type: ${doc.type}, unit: ${doc.unitNumber}`);
    console.log(`User role: ${user.role}, unit: ${user.unitNumber}, selected type: ${selectedType}`);
    console.log(`Accessible types: ${accessibleTypes.join(', ')}`);
    
    // 1. For admins, if "all" is selected, show all documents
    if (user.role === 'admin' && selectedType === 'all') {
      console.log('Admin with all selected - showing');
      return true;
    }
    
    // 2. Check if the document type is accessible to the user's role
    if (!accessibleTypes.includes(doc.type)) {
      console.log(`Document type ${doc.type} not accessible to user role ${user.role} - hiding`);
      return false;
    }
    
    // 3. Check if the type matches the filter (if filter is not 'all')
    if (selectedType !== 'all' && doc.type !== selectedType) {
      console.log(`Document type ${doc.type} doesn't match filter ${selectedType} - hiding`);
      return false;
    }
    
    // 4. For regular users and guests, show documents for their unit or for all units
    if (user.role === 'user' || user.role === 'guest') {
      // For guests, show all "all" documents
      if (user.role === 'guest') {
        return doc.unitNumber === 'all';
      }
      // Show documents for "all" units or matching user's unit
      // Convert both to strings to ensure proper comparison
      const docUnit = String(doc.unitNumber);
      const userUnit = String(user.unitNumber);
      
      // Get all units owned by the user from the units data
      const userOwnedUnits = units
        .filter(unit => unit.owner === user.username)
        .map(unit => String(unit.unitNumber));
      
      console.log(`User ${user.username} owns units: ${userOwnedUnits.join(', ')}`);
      
      const shouldShow = docUnit === 'all' || userOwnedUnits.includes(docUnit);
      console.log(`Document ${doc.title} (unit ${docUnit}): ${shouldShow ? 'SHOWING' : 'HIDING'}`);
      return shouldShow;
    }
    
    console.log('Showing document');
    return true;
  });
  
  console.log('Filtered documents:', filteredDocuments);

  // Get available document types for the filter dropdown
  const getFilterOptions = () => {
    if (!user) return [];
    const options = [];
    // Add "All Documents" option for admin, regular users, committee members, and guests
    if (user.role === 'admin' || user.role === 'user' || user.role === 'committee_member' || user.role === 'guest') {
      options.push({ value: 'all', label: 'All Documents' });
    }
    if (accessibleTypes.includes('general')) {
      options.push({ value: 'general', label: 'General Documents' });
    }
    if (accessibleTypes.includes('financial')) {
      options.push({ value: 'financial', label: 'Financial Documents' });
    }
    return options;
  };

  const filterOptions = getFilterOptions();

  // Determine upload/delete permissions (remains the same)
  const canUserManageDocuments = user && (
    user.role === 'admin' || 
    user.role === 'treasurer' || 
    user.role === 'secretary'
  );
  const canUserUploadAny = user && (user.role === 'admin' || user.role === 'treasurer' || user.role === 'secretary');

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 text-center p-4">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>Documents - Strata Management</title>
      </Head>

      <header className="bg-blue-600 text-white">
        <div className="w-full px-2">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center text-white hover:text-gray-200 ml-2">
              <FiArrowLeft className="mr-2" /> Back to Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center mr-2"
            >
              <FiLogOut className="mr-2" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Document Storage</h1>
          {canUserUploadAny && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Upload Document
            </button>
          )}
        </div>

        <div className="mb-6">
          <label htmlFor="doc-type-filter" className="sr-only">Filter by document type</label>
          <select
            id="doc-type-filter"
            className="border rounded-md px-4 py-2"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            {filterOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDocuments.length > 0 ? (
                 filteredDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-blue-600">
                        <a href={doc.path} target="_blank" rel="noopener noreferrer">
                          {doc.title}
                        </a>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${doc.type === 'general' ? 'bg-purple-100 text-purple-800' : 
                          doc.type === 'financial' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                        {doc.type.charAt(0).toUpperCase() + doc.type.slice(1).replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">Unit {doc.unitNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <a
                        href={doc.path}
                        download
                        className="text-blue-600 hover:text-blue-800 mr-4"
                      >
                        Download
                      </a>
                      {canUserManageDocuments && 
                       ((user.role === 'admin') || 
                        (user.role === 'treasurer' && doc.type === 'financial') || 
                        (user.role === 'secretary' && doc.type === 'general')) && (
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                 ))
              ) : (
                 <tr><td colSpan="5" className="text-center py-4 text-gray-500">No documents match the current filter or permissions.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showUploadModal && canUserUploadAny && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Upload Document</h2>
            <form onSubmit={handleUpload}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Title
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={newDocument.title}
                  onChange={(e) => setNewDocument({ ...newDocument, title: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Type
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={newDocument.type}
                  onChange={(e) => setNewDocument({ ...newDocument, type: e.target.value })}
                  disabled={ (user?.role === 'secretary' && newDocument.type !== 'general') || (user?.role === 'treasurer' && newDocument.type !== 'financial') }
                >
                  {(user?.role === 'admin' || user?.role === 'secretary') && 
                    <option value="general">General Document</option>} 
                  {(user?.role === 'admin' || user?.role === 'treasurer') && 
                    <option value="financial">Financial Report</option>} 
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Unit Number
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={newDocument.unitNumber}
                  onChange={(e) => setNewDocument({ ...newDocument, unitNumber: e.target.value })}
                  required
                >
                  <option value="">Select a unit</option>
                  <option value="all">All Units</option>
                  {units && units.length > 0 && units.map((unit) => (
                    <option key={unit.unitNumber} value={unit.unitNumber}>
                      Unit {unit.unitNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  File
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setNewDocument({ ...newDocument, file: e.target.files[0] })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border rounded-md hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
