import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const mongo_url = process.env.DB_URI; 

mongoose.connect(mongo_url)
  .then(() => {
    console.log('✅ MongoDB connected...');
  })
  .catch((err) => {
    console.log('❌ MongoDB Connection Error: ', err);
  });