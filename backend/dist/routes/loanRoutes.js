"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middlewares/auth");
const role_1 = require("../middlewares/role");
const upload_1 = require("../middlewares/upload");
const User_1 = require("../models/User");
const borrowerController_1 = require("../controllers/borrowerController");
const adminController_1 = require("../controllers/adminController");
const router = (0, express_1.Router)();
// Borrower Routes
router.post('/apply', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.BORROWER]), upload_1.upload.single('salarySlip'), borrowerController_1.applyLoan);
router.get('/my-loans', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.BORROWER]), borrowerController_1.getMyLoans);
// Admin / Dashboard Routes
// Sales
router.get('/sales', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.SALES]), adminController_1.getSalesLeads);
// Sanction
router.get('/sanction', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.SANCTION]), adminController_1.getSanctionLoans);
router.post('/sanction/:id', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.SANCTION]), adminController_1.processSanction);
// Disbursement
router.get('/disbursement', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.DISBURSEMENT]), adminController_1.getDisbursementLoans);
router.post('/disbursement/:id', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.DISBURSEMENT]), adminController_1.processDisbursement);
// Collection
router.get('/collection', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.COLLECTION]), adminController_1.getCollectionLoans);
router.post('/collection/:id/payment', auth_1.authenticate, (0, role_1.authorizeRole)([User_1.Role.COLLECTION]), adminController_1.processPayment);
exports.default = router;
