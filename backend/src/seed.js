import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';

const DEMO_ACCOUNTS = [
  {
    name: 'Demo Admin',
    email: 'admin@example.com',
    password: 'AdminPass123',
    role: 'admin',
    bio: 'Demo administrator account for testing role-based access control.',
  },
  {
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'DemoPass123',
    role: 'user',
    bio: 'Standard member account for exploring protected routes and settings.',
  },
];

const seed = async () => {
  try {
    await connectDB();

    for (const account of DEMO_ACCOUNTS) {
      const existing = await User.findOne({ email: account.email });
      if (existing) {
        console.log(`Skipped existing account: ${account.email}`);
        continue;
      }
      await User.create(account);
      console.log(`Created ${account.role} account: ${account.email}`);
    }

    console.log('\nDemo credentials:');
    console.log('  Admin -> admin@example.com / AdminPass123');
    console.log('  User  -> demo@example.com  / DemoPass123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
