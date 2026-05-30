import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRoutes from './routes/authRoutes';
import loanRoutes from './routes/loanRoutes';

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('Loan Management System API is running');
});

import { MongoMemoryServer } from 'mongodb-memory-server';
import User, { Role } from './models/User';
import bcrypt from 'bcrypt';

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/creditsea';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log('Failed to connect to local MongoDB. Starting in-memory database...');
    try {
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log('Connected to In-Memory MongoDB');
      
      // Auto-seed in-memory DB
      const salt = await bcrypt.genSalt(10);
      const defaultPassword = await bcrypt.hash('password123', salt);
      const users = [
        { name: 'Admin User', email: 'admin@creditsea.com', password: defaultPassword, role: Role.ADMIN },
        { name: 'Sales Exec', email: 'sales@creditsea.com', password: defaultPassword, role: Role.SALES },
        { name: 'Sanction Exec', email: 'sanction@creditsea.com', password: defaultPassword, role: Role.SANCTION },
        { name: 'Disbursement Exec', email: 'disbursement@creditsea.com', password: defaultPassword, role: Role.DISBURSEMENT },
        { name: 'Collection Exec', email: 'collection@creditsea.com', password: defaultPassword, role: Role.COLLECTION },
        { name: 'Test Borrower', email: 'borrower@example.com', password: defaultPassword, role: Role.BORROWER },
      ];
      await User.insertMany(users);
      console.log('Auto-seeded In-Memory DB with test users.');

      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    } catch (memoryDbError) {
      console.error('Failed to start In-Memory MongoDB:', memoryDbError);
    }
  }
};

connectDB();
