import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import dbConnection from './config/dbConnection.js';
import userRoutes from './routes/userRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import requestRoutes from './routes/requestRoutes.js';

dotenv.config();

const app = express();
const port = 3000;

// Connect to MongoDB
dbConnection();

app.use(express.json()); // Middleware to parse JSON request bodies
app.use(cors());

app.use('/api/users', userRoutes()); // Use userRoutes for /api/users endpoint
app.use('/api/feedback', feedbackRoutes()); // Use feedbackRoutes for /api/feedback endpoint
app.use('/api/requests', requestRoutes()); // Use requestRoutes for /api/requests endpoint
app.get('/test', (req, res) => {
    res.send('Server is running!');
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});