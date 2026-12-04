import { configDotenv } from 'dotenv';
import express from 'express';
import cors from 'cors';
import connectDB from './src/config/db.js';
import { registerUser } from './src/controller/registerUser.js';
import { loginUser } from './src/controller/loginUser.js';
import { getDashboardData } from './src/controller/dashboardController.js';
import { getAIInsights } from './src/controller/aiController.js';
import { authenticateToken } from './src/controller/authController.js';
import transactionRoutes from './src/routes/transactionRoutes.js';

configDotenv();
const app = express();
const PORT = Number(process.env.PORT) || 5000;
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/users/register', registerUser);
app.post('/api/users/login', loginUser);
app.get('/api/users/dashboard', authenticateToken, getDashboardData);
app.post('/api/ai/insights', authenticateToken, getAIInsights);
app.use('/api/transactions', transactionRoutes);

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required to start the API');
}
connectDB()
    .then(() => app.listen(PORT, () => {
        console.log(`API listening on port ${PORT}`);
    }))
    .catch((error) => {
        console.error('Unable to start API:', error.message);
        process.exitCode = 1;
    });