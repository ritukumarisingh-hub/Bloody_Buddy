import express from 'express';
import { signupUser, loginUser, getCurrentUser, updateCurrentUser } from '../controllers/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const userRoutes = () => {
    const router = express.Router();

    router.post("/signup", signupUser);
    router.post("/login", loginUser);
    router.get("/get", authMiddleware, getCurrentUser);
    router.patch("/update", authMiddleware, updateCurrentUser);

    return router;
}
export default userRoutes;