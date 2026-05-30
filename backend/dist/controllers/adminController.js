"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processPayment = exports.getCollectionLoans = exports.processDisbursement = exports.getDisbursementLoans = exports.processSanction = exports.getSanctionLoans = exports.getSalesLeads = void 0;
const User_1 = __importStar(require("../models/User"));
const LoanApplication_1 = __importStar(require("../models/LoanApplication"));
const Payment_1 = __importDefault(require("../models/Payment"));
// SALES MODULE: Get borrowers who registered but haven't applied
const getSalesLeads = async (req, res) => {
    try {
        const borrowers = await User_1.default.find({ role: User_1.Role.BORROWER });
        const borrowersWithLoans = await LoanApplication_1.default.distinct('userId');
        // Users without loans
        const leads = borrowers.filter(b => !borrowersWithLoans.some(id => id.toString() === b._id.toString()));
        res.status(200).json(leads);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getSalesLeads = getSalesLeads;
// SANCTION MODULE
const getSanctionLoans = async (req, res) => {
    try {
        const loans = await LoanApplication_1.default.find({ status: LoanApplication_1.LoanStatus.APPLIED }).populate('userId', 'name email');
        res.status(200).json(loans);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getSanctionLoans = getSanctionLoans;
const processSanction = async (req, res) => {
    try {
        const { id } = req.params;
        const { action, reason } = req.body; // action: 'APPROVE' or 'REJECT'
        const loan = await LoanApplication_1.default.findById(id);
        if (!loan) {
            res.status(404).json({ message: 'Loan not found' });
            return;
        }
        if (loan.status !== LoanApplication_1.LoanStatus.APPLIED) {
            res.status(400).json({ message: 'Loan is not in APPLIED state' });
            return;
        }
        if (action === 'APPROVE') {
            loan.status = LoanApplication_1.LoanStatus.APPROVED;
        }
        else if (action === 'REJECT') {
            if (!reason) {
                res.status(400).json({ message: 'Rejection reason is required' });
                return;
            }
            loan.status = LoanApplication_1.LoanStatus.REJECTED;
            loan.rejectionReason = reason;
        }
        else {
            res.status(400).json({ message: 'Invalid action' });
            return;
        }
        await loan.save();
        res.status(200).json({ message: `Loan ${action.toLowerCase()}d successfully`, loan });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.processSanction = processSanction;
// DISBURSEMENT MODULE
const getDisbursementLoans = async (req, res) => {
    try {
        const loans = await LoanApplication_1.default.find({ status: LoanApplication_1.LoanStatus.APPROVED }).populate('userId', 'name email');
        res.status(200).json(loans);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getDisbursementLoans = getDisbursementLoans;
const processDisbursement = async (req, res) => {
    try {
        const { id } = req.params;
        const loan = await LoanApplication_1.default.findById(id);
        if (!loan) {
            res.status(404).json({ message: 'Loan not found' });
            return;
        }
        if (loan.status !== LoanApplication_1.LoanStatus.APPROVED) {
            res.status(400).json({ message: 'Loan is not in APPROVED state' });
            return;
        }
        loan.status = LoanApplication_1.LoanStatus.DISBURSED;
        await loan.save();
        res.status(200).json({ message: 'Loan disbursed successfully', loan });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.processDisbursement = processDisbursement;
// COLLECTION MODULE
const getCollectionLoans = async (req, res) => {
    try {
        const loans = await LoanApplication_1.default.find({ status: { $in: [LoanApplication_1.LoanStatus.DISBURSED, LoanApplication_1.LoanStatus.CLOSED] } }).populate('userId', 'name email');
        // For each loan, get total paid amount
        const loansWithPayments = await Promise.all(loans.map(async (loan) => {
            const payments = await Payment_1.default.find({ loanId: loan._id });
            const amountPaid = payments.reduce((sum, p) => sum + p.amount, 0);
            return { ...loan.toObject(), amountPaid, payments };
        }));
        res.status(200).json(loansWithPayments);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getCollectionLoans = getCollectionLoans;
const processPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { utrNumber, amount, date } = req.body;
        const loan = await LoanApplication_1.default.findById(id);
        if (!loan) {
            res.status(404).json({ message: 'Loan not found' });
            return;
        }
        if (loan.status !== LoanApplication_1.LoanStatus.DISBURSED) {
            res.status(400).json({ message: 'Cannot add payment to non-disbursed loan' });
            return;
        }
        // Check UTR uniqueness
        const existingPayment = await Payment_1.default.findOne({ utrNumber });
        if (existingPayment) {
            res.status(400).json({ message: 'UTR number already exists' });
            return;
        }
        const payment = new Payment_1.default({
            loanId: loan._id,
            utrNumber,
            amount: Number(amount),
            date: new Date(date)
        });
        await payment.save();
        // Check total paid amount
        const allPayments = await Payment_1.default.find({ loanId: loan._id });
        const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
        // Auto-close if fully paid
        // Using a small epsilon for floating point comparison if necessary, but integers/simple floats from JS might be fine here
        if (totalPaid >= loan.totalRepayment - 0.01) {
            loan.status = LoanApplication_1.LoanStatus.CLOSED;
            await loan.save();
        }
        res.status(201).json({ message: 'Payment recorded successfully', payment, loanClosed: loan.status === LoanApplication_1.LoanStatus.CLOSED });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.processPayment = processPayment;
