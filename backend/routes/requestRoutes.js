import express from 'express';
import { createRequest, getDonationsByUserId, getRequestsByUserId, updateRequest, getActiveRequestsByUserId } from '../controllers/requestController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const requestRoutes = () => {
    const router = express.Router();

    router.get("/get-requests", authMiddleware, getRequestsByUserId);
    router.get("/get-donations", authMiddleware, getDonationsByUserId);
    router.get("/get-active-requests", authMiddleware, getActiveRequestsByUserId);
    router.post('/create', authMiddleware, createRequest);
    router.patch('/update/:id', authMiddleware, updateRequest);

    return router;
}

export default requestRoutes;