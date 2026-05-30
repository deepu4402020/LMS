import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import User, { Role } from '../models/User';

dotenv.config();

const seedDatabase = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/creditsea';
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing users to prevent duplicates (optional, or just use upsert)
    await User.deleteMany({});
    console.log('Cleared existing users');

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    const users = [
      {
        name: 'Admin User',
        email: 'admin@creditsea.com',
        password: defaultPassword,
        role: Role.ADMIN,
      },
      {
        name: 'Sales Exec',
        email: 'sales@creditsea.com',
        password: defaultPassword,
        role: Role.SALES,
      },
      {
        name: 'Sanction Exec',
        email: 'sanction@creditsea.com',
        password: defaultPassword,
        role: Role.SANCTION,
      },
      {
        name: 'Disbursement Exec',
        email: 'disbursement@creditsea.com',
        password: defaultPassword,
        role: Role.DISBURSEMENT,
      },
      {
        name: 'Collection Exec',
        email: 'collection@creditsea.com',
        password: defaultPassword,
        role: Role.COLLECTION,
      },
      {
        name: 'Test Borrower',
        email: 'borrower@example.com',
        password: defaultPassword,
        role: Role.BORROWER,
      },
    ];

    await User.insertMany(users);
    console.log('Successfully seeded users');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
