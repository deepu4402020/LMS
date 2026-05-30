# Loan Management System

A full-stack Loan Management System consisting of a Borrower Portal and an Operations Dashboard with Role-Based Access Control (RBAC).

## Tech Stack
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: MongoDB (Mongoose)

## Project Structure
- `/frontend` - Next.js application
- `/backend` - Express.js API

## Setup Instructions

### 1. Database Setup
The application uses MongoDB. If a local instance is not running, the backend will automatically use an in-memory database (`mongodb-memory-server`) to allow it to run without any setup.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
   *Update `MONGODB_URI` in `.env` if you are using a cloud database.*
4. Seed the database with the required roles and test accounts:
   ```bash
   npm run seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`.

---

## Testing Credentials

You can use the following credentials to test the various roles on the application.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@creditsea.com` | `password123` |
| **Sales** | `sales@creditsea.com` | `password123` |
| **Sanction** | `sanction@creditsea.com` | `password123` |
| **Disbursement** | `disbursement@creditsea.com` | `password123` |
| **Collection** | `collection@creditsea.com` | `password123` |
| **Borrower** | `borrower@example.com` | `password123` |

## Features Implemented
- **End-to-end Application Flow**: Register -> Apply -> Approve -> Disburse -> Pay -> Close
- **Business Rule Engine (BRE)**: Validates age, salary, PAN, and employment status.
- **RBAC**: Secure API routes and frontend dashboards based on user role.
- **Polished UI**: Modern FinTech design with "Plus Jakarta Sans" typography, soft shadows, and clean layouts.
