import Head from 'next/head';
import Link from 'next/link';

export default function Custom500() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <Head>
        <title>500 - Server Error</title>
      </Head>

      <div className="text-center">
        <h1 className="text-6xl font-bold text-red-600 mb-4">500</h1>
        <h2 className="text-2xl font-semibold mb-4">Server Error</h2>
        <p className="text-gray-600 mb-6">
          An unexpected server error has occurred. Please try again later.
        </p>
        <div className="space-x-4">
          <Link href="/" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
            Go Home
          </Link>
          <Link href="/contact" className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
} 