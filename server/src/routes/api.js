import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getWordDetails, getUserProgress } from '../controllers/languageController.js';

const router = Router();

// All routes in this file are protected by the auth middleware
router.use(authMiddleware);

router.post('/word-details', getWordDetails);
router.get('/progress', getUserProgress);

// Placeholder for future sync endpoint
router.post('/sync-progress', (req, res) => {
    res.status(501).json({ message: 'Not Implemented' });
});

export default router;
