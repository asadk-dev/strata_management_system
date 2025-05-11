# Strata Management Platform

## Overview
A comprehensive strata management web application for managing residential and commercial properties including unit tracking, maintenance requests, financial management, document storage, and community forums.

## Project Background

This project was my first web application to be deployed to production, as well as my first project managed using Git version control. It was built as a learning project to gain hands on experience with modern web development, deployment workflows, authentication, database design and CI/CD pipelines. AI tools were used to assist with development due to the project's scope, while I remained responsible for the project's architecture, implementation, debugging, testing, and deployment.

## Live Deployment

https://strata-management-asad.vercel.app/

You can explore the application using the guest account or run it locally by following the setup instructions below.

## Screenshots

A selection of the application's key pages.

### Login Page
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Unit Management (Admin View)
![Units](screenshots/units.png)

### Maintenance Requests 
![Maintenance](screenshots/maintenance.png)

### Financial Management
![Financial](screenshots/finance.png)

### Community Forum
![Forum](screenshots/forum.png)

### Mobile View
<img src="screenshots/mobile.png" alt="Mobile" style="width:50%; height:auto;">

## Project Features
- **User Authentication & Permission Access:** Secure login with support for multiple user roles (admin, secretary, treasurer, chairperson, committee member, user, and guest)
- **Unit Management:** Comprehensive unit tracking with filtering for specific floors, owner assignment, and search capabilities
- **Maintenance Requests:** Complete lifecycle management of maintenance requests with status tracking and commenting
- Financial Management: Fund tracking, levy management, transaction history, and balance updates
- **Document Storage:** Upload and download documents with access control based on user permissions
- **Community Forum:** Discussions and comments with categorisation and moderation
- **Strata Roll:** Complete user directory and contact information
- **Guest View Mode:** Read-only access for public demonstration without database modification capabilities

## Technology Stack
- **Frontend**: Next.js 14, React, Tailwind CSS, Headless UI
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Custom JWT-based authentication
- **File Storage**: Local filesystem with upload management
- **Deployment**: Vercel

## Local Development and Testing
### Prerequisites
- Node.js (version 18.x or later)
- npm (Node Package Manager)
- MongoDB (running locally or a cloud instance like MongoDB Atlas)

### Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   cd strata_management_system-main
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory with the following variables:
   ```
   MONGODB_URI=mongodb://localhost:27017/strata-management
   NEXTAUTH_URL=http://localhost:3000
   ```

4. Run the development server:
   ```
   npm run dev
   ```

5. Open your browser and navigate to http://localhost:3000

## Guest View Mode
To allow public demonstration without database modification, a "View as Guest" feature has been implemented on the login page. Guests can:
- Browse all main application pages
- View maintenance requests and statuses
- See financial information and levy details
- Access shared documents
- Read forum discussions and comments

Guest users are restricted from:
- Creating, editing, or deleting any data
- Uploading documents
- Making payments or financial changes
- Posting in the forum
- Accessing administrative functions

This dual mode design demonstrates careful consideration of both user experience and application security.
