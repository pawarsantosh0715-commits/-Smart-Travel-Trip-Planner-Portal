import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });

  try {
    await connectDB();
  } catch {
    console.warn('Running without an active MongoDB connection. Check MONGO_URI or ensure MongoDB is running.');
  }
}

startServer();
