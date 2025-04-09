import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';

const Documents = () => {
  const { user, logout } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [newDocument, setNewDocument] = useState({
    title: '',
    type: 'general',
    unitNumber: '',
    file: null
  });

  useEffect(() => {
    fetchDocuments();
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
      setDocuments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    // Check if the user has permission to upload this type of document
    const canUpload = user && (
      user.role === 'admin' || 
      (user.role === 'treasurer' && newDocument.type === 'financial') ||
      (user.role === 'secretary' && newDocument.type === 'general') // Secretary can upload general
    );

    if (!canUpload) {
      alert('You do not have permission to upload this type of document.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', newDocument.file);

      // First upload the file
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData
      });

      if (!uploadResponse.ok) throw new Error('Failed to upload file');
      const { fileName } = await uploadResponse.json();

      // Then create the document record
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({
          ...newDocument,
          fileName
        }),
      });

      if (!response.ok) throw new Error('Failed to create document');
      const data = await response.json();
      setDocuments([...documents, data]);
      setShowUploadModal(false);
      setNewDocument({ title: '', type: 'general', unitNumber: '', file: null });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    // Find the document to check its type for permission
    const docToDelete = documents.find(doc => doc.id === id);
    if (!docToDelete) {
        setError("Document not found.");
        return;
    }

    // Check permissions for deletion (Admin can delete any, Treasurer only financial, Secretary only general)
    const canDelete = user && (
        user.role === 'admin' ||
        (user.role === 'treasurer' && docToDelete.type === 'financial') ||
        (user.role === 'secretary' && docToDelete.type === 'general')
    );

    if (!canDelete) {
        alert('You do not have permission to delete this type of document.');
        return;
    }

    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      if (!response.ok) throw new Error('Failed to delete document');
      setDocuments(documents.filter(doc => doc.id !== id));
    } catch (err) {
      setError(err.message);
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
      default:
        return [];
    }
  };
  const accessibleTypes = getAccessibleTypes();

  // Filter documents based on selected type AND user role permissions
  const filteredDocuments = documents.filter(doc => {
    if (!user) return false;
    // 1. For admins, if "all" is selected, show all documents
    if (user.role === 'admin' && selectedType === 'all') {
      return true;
    }
    // 2. Check if the document type is accessible to the user's role
    if (!accessibleTypes.includes(doc.type)) {
      return false;
    }
    // 3. Check if the type matches the filter (if filter is not 'all')
    if (selectedType !== 'all' && doc.type !== selectedType) {
      return false;
    }
    // 4. For regular users, only show documents for their unit
    if (user.role === 'user' && doc.unitNumber !== user.unitNumber) {
      return false;
    }
    return true;
  });

  // Get available document types for the filter dropdown
  const getFilterOptions = () => {
    if (!user) return [];
    const options = [];
    // Add "All Documents" option for admin, regular users, and committee members
    if (user.role === 'admin' || user.role === 'user' || user.role === 'committee_member') {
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
              onClick={logout}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">Upload Document</h2>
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
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={newDocument.unitNumber}
                  onChange={(e) => setNewDocument({ ...newDocument, unitNumber: e.target.value })}
                  required
                />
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
