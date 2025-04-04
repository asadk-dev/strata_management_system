import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const About = () => {
  return (
    <div className="min-h-screen">
      <Head>
        <title>About - Building Management</title>
        <meta name="description" content="About our building management system" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <Link href="/" className="text-2xl font-bold">Start Building Management</Link>
      </header>

      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">About Us</h1>
        <div className="prose max-w-none">
          <p className="mb-4">
            Start Building Management is a comprehensive solution for managing residential strata properties.
            Our platform simplifies the complex tasks involved in building management, making it easier for
            owners, residents, and managers to collaborate effectively.
          </p>
          <h2 className="text-2xl font-semibold mt-6 mb-4">Our Features</h2>
          <ul className="list-disc pl-6 mb-4">
            <li>Document Management</li>
            <li>Strata Roll Management</li>
            <li>Levy Notice Distribution</li>
            <li>Budget Planning and Tracking</li>
            <li>Maintenance Request System</li>
            <li>Community Forum</li>
          </ul>
        </div>
      </main>
    </div>
  );
};

export default About;
