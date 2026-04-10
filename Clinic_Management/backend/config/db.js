import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not set. Add it in backend/.env');
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.error('Expected URI example: mongodb://127.0.0.1:27017/ai-clinic');
    console.error('Make sure MongoDB server is running before starting the backend.');
    process.exit(1);
  }
};

export default connectDB;
