import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const dbConnect = async ()=>{
    try {
        mongoose.connection.on('connected', () => {
            console.log('Database connected successfully');
        })
        await mongoose.connect(process.env.MONGO_URI);
    } catch (error) {
        console.log(`Some error occured in connecting to database: ${error}`);
    }
}

export default dbConnect;