import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { addSalary, addSalariesBulk, getSalary, getAllSalaries } from '../controllers/salaryController.js';

const router = express.Router();

router.post('/add', authMiddleware, addSalary);
router.post('/bulk', authMiddleware, addSalariesBulk);

router.get('/all', authMiddleware, getAllSalaries);
router.get('/:id/:role', authMiddleware, getSalary);

export default router;