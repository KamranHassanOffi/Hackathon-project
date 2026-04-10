import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import SubscriptionPlan from '../models/SubscriptionPlan.js';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-clinic');
  const existing = await User.findOne({ email: 'admin@clinic.com' });
  if (existing) {
    console.log('Admin already exists.');
    process.exit(0);
  }
  await User.create({
    email: 'admin@clinic.com',
    password: 'Admin@123',
    role: 'admin',
    firstName: 'Admin',
    lastName: 'User',
    phone: '',
  });
  console.log('Admin created: admin@clinic.com / Admin@123');

  const planCount = await SubscriptionPlan.countDocuments();
  if (planCount === 0) {
    await SubscriptionPlan.create([
      { name: 'Starter', description: 'For small clinics', price: 49, billingCycle: 'monthly', features: ['Up to 2 doctors', '100 patients'], maxDoctors: 2, maxReceptionists: 1, maxPatients: 100 },
      { name: 'Professional', description: 'Growing practices', price: 99, billingCycle: 'monthly', features: ['Up to 5 doctors', '500 patients', 'AI diagnosis'], maxDoctors: 5, maxReceptionists: 3, maxPatients: 500 },
      { name: 'Enterprise', description: 'Large clinics', price: 199, billingCycle: 'monthly', features: ['Unlimited', 'Priority support'], maxDoctors: 50, maxReceptionists: 20, maxPatients: 5000 },
    ]);
    console.log('Subscription plans created.');
  }
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
