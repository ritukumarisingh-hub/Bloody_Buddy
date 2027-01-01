import express from 'express';
import { submitFeedback } from '../controllers/feedbackController.js';
import { getAllFeedback } from '../controllers/feedbackController.js';

const feedbackRoutes = () => {
    const router = express.Router();

    router.post("/submit", submitFeedback);
    router.get("/all", getAllFeedback);

    return router;
}

export default feedbackRoutes;