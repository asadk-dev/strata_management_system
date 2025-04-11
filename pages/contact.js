import { useState } from 'react';
import Head from 'next/head';
import { FiMail, FiPhone, FiMapPin, FiRefreshCw } from 'react-icons/fi';
import Link from 'next/link';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [method, setMethod] = useState('POST');
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSubmitStatus('');
    setErrorMessage('');

    try {
      let response;
      if (method === 'POST') {
        response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
      } else {
        const queryParams = new URLSearchParams(formData).toString();
        response = await fetch(`/api/contact?${queryParams}`);
      }

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Failed to submit form');
        setSubmitStatus('error');
        return;
      }

      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrorMessage('Network error. Please try again later.');
      setSubmitStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMethod = () => {
    setMethod(prev => prev === 'POST' ? 'GET' : 'POST');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Contact Us - {process.env.NEXT_PUBLIC_BUILDING_NAME}</title>
        <meta name="description" content="Contact our strata management team" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <div className="container mx-auto">
          <Link href="/" className="text-2xl font-bold hover:text-gray-200">Strata Management</Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">Contact Us</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-6">Get in Touch</h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <FiMail className="text-2xl text-blue-600 mr-4" />
                <div>
                  <h3 className="font-semibold">Email</h3>
                  <p className="text-gray-600">{process.env.NEXT_PUBLIC_MANAGEMENT_EMAIL}</p>
                </div>
              </div>
              <div className="flex items-center">
                <FiPhone className="text-2xl text-blue-600 mr-4" />
                <div>
                  <h3 className="font-semibold">Phone</h3>
                  <p className="text-gray-600">{process.env.NEXT_PUBLIC_MANAGEMENT_PHONE}</p>
                </div>
              </div>
              <div className="flex items-center">
                <FiMapPin className="text-2xl text-blue-600 mr-4" />
                <div>
                  <h3 className="font-semibold">Address</h3>
                  <p className="text-gray-600">{process.env.NEXT_PUBLIC_BUILDING_ADDRESS}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Send us a Message</h2>
              <button
                onClick={toggleMethod}
                className="flex items-center text-blue-600 hover:text-blue-800"
                title={`Switch to ${method === 'POST' ? 'GET' : 'POST'} method`}
              >
                <FiRefreshCw className="mr-1" />
                <span className="text-sm font-medium">{method} Method</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {isLoading ? 'Sending...' : 'Send Message'}
              </button>
              {submitStatus === 'success' && (
                <div className="text-green-600 text-center">
                  Your message has been received. We will get back to you soon.
                </div>
              )}
              {submitStatus === 'error' && (
                <div className="text-red-600 text-center">
                  {errorMessage || 'Failed to send message. Please try again.'}
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
