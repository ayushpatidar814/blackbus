import express from 'express';
import { getAuditLogs } from '../controllers/auditController.js';
import protect from '../middlewares/authMiddleware.js';
import adminAuth from '../middlewares/adminMiddleware.js';

const auditRouter = express.Router();

auditRouter.get('/', protect, adminAuth, getAuditLogs);

export default auditRouter;