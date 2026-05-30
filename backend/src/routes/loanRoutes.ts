import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { authorizeRole } from '../middlewares/role';
import { upload } from '../middlewares/upload';
import { Role } from '../models/User';
import { applyLoan, getMyLoans } from '../controllers/borrowerController';
import {
  getSalesLeads,
  getSanctionLoans,
  processSanction,
  getDisbursementLoans,
  processDisbursement,
  getCollectionLoans,
  processPayment,
} from '../controllers/adminController';

const router = Router();

// Borrower Routes
router.post('/apply', authenticate, authorizeRole([Role.BORROWER]), upload.single('salarySlip'), applyLoan);
router.get('/my-loans', authenticate, authorizeRole([Role.BORROWER]), getMyLoans);

// Admin / Dashboard Routes
// Sales
router.get('/sales', authenticate, authorizeRole([Role.SALES]), getSalesLeads);

// Sanction
router.get('/sanction', authenticate, authorizeRole([Role.SANCTION]), getSanctionLoans);
router.post('/sanction/:id', authenticate, authorizeRole([Role.SANCTION]), processSanction);

// Disbursement
router.get('/disbursement', authenticate, authorizeRole([Role.DISBURSEMENT]), getDisbursementLoans);
router.post('/disbursement/:id', authenticate, authorizeRole([Role.DISBURSEMENT]), processDisbursement);

// Collection
router.get('/collection', authenticate, authorizeRole([Role.COLLECTION]), getCollectionLoans);
router.post('/collection/:id/payment', authenticate, authorizeRole([Role.COLLECTION]), processPayment);

export default router;
