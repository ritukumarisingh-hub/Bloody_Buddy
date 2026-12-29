import express from 'express';
import dotenv from 'dotenv';
import dbConnection from './config/dbConnection.js';

dotenv.config();

const app = express();
const port = 3000;

// Connect to MongoDB
dbConnection();

app.use(express.json()); // Middleware to parse JSON request bodies


app.get('/test', (req, res) => {
    res.send('Server is running!');
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});