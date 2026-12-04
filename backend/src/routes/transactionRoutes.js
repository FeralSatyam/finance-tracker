import express from 'express';
import { authenticateToken } from '../controller/authController.js';
import {
    createTransaction,
    deleteTransaction,
    getTransaction,
    updateTransaction
} from '../controller/transactionController.js';

const router = express.Router();

router.use(authenticateToken);
router.route('/')
    .get(getTransaction)
    .post(createTransaction);
router.route('/:id')
    .patch(updateTransaction)
    .delete(deleteTransaction);

export default router;
