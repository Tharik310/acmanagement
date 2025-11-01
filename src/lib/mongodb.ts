import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ac-hall-management';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

interface GlobalWithMongoose extends Global {
  mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | undefined;
}

let cached: GlobalWithMongoose['mongoose'];

if (!(global as unknown as GlobalWithMongoose).mongoose) {
  (global as unknown as GlobalWithMongoose).mongoose = { conn: null, promise: null };
}

cached = (global as unknown as GlobalWithMongoose).mongoose;

async function connectDB() {
  if (cached?.conn) {
    console.log('Using cached MongoDB connection');
    return cached.conn;
  }

  if (!cached?.promise) {
    console.log('Creating new MongoDB connection');
    const opts = {
      bufferCommands: false,
    };

    cached!.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('MongoDB connected successfully');
      return mongoose;
    }).catch((error) => {
      console.error('MongoDB connection error:', error);
      throw error;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    console.error('Error establishing MongoDB connection:', e);
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}

export default connectDB;