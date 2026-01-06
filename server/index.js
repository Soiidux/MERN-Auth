import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import dbConnect from './config/dbConnect.js';
import router from './routes/authRouter.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
dbConnect();

// --- CORRECT ORDER ---

// 1. CORS should be the first middleware to handle preflight requests
const corsOptions = {
    origin: 'http://localhost:5173',
    credentials: true,
    methods : ["GET","POST","DELETE","OPTIONS"],
    allowedHeaders : ["Content-Type","Authorization"]
}
app.use(cors(corsOptions));

// 2. Other middleware comes AFTER cors
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());


// --- ROUTES ---

app.get("/", (req, res) => {
    res.send("Server is up");
});

app.use("/api/auth/users",router);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
