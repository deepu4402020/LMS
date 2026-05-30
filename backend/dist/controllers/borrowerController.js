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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyLoans = exports.applyLoan = void 0;
const LoanApplication_1 = __importStar(require("../models/LoanApplication"));
const calculateAge = (dob) => {
    const diff_ms = Date.now() - dob.getTime();
    const age_dt = new Date(diff_ms);
    return Math.abs(age_dt.getUTCFullYear() - 1970);
};
const applyLoan = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const { panNumber, dob, monthlySalary, employmentMode, loanAmount, tenureDays } = req.body;
        if (!req.file) {
            res.status(400).json({ message: 'Salary slip is required' });
            return;
        }
        const salarySlipUrl = `/uploads/${req.file.filename}`;
        // Parsing values
        const parsedDob = new Date(dob);
        const parsedSalary = Number(monthlySalary);
        const parsedLoanAmount = Number(loanAmount);
        const parsedTenureDays = Number(tenureDays);
        // Business Rule Engine (BRE) Validation
        const age = calculateAge(parsedDob);
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (age < 23 || age > 50) {
            res.status(400).json({ message: 'BRE Rejected: Age must be between 23 and 50' });
            return;
        }
        if (parsedSalary < 25000) {
            res.status(400).json({ message: 'BRE Rejected: Salary must be at least ₹25,000 / month' });
            return;
        }
        if (!panRegex.test(panNumber)) {
            res.status(400).json({ message: 'BRE Rejected: Invalid PAN format' });
            return;
        }
        if (employmentMode === LoanApplication_1.EmploymentMode.UNEMPLOYED) {
            res.status(400).json({ message: 'BRE Rejected: Applicant cannot be Unemployed' });
            return;
        }
        // Calculate Repayment
        const interestRate = 12; // 12% p.a. fixed
        const simpleInterest = (parsedLoanAmount * interestRate * parsedTenureDays) / (365 * 100);
        const totalRepayment = parsedLoanAmount + simpleInterest;
        const loanApplication = new LoanApplication_1.default({
            userId,
            panNumber,
            dob: parsedDob,
            monthlySalary: parsedSalary,
            employmentMode,
            salarySlipUrl,
            loanAmount: parsedLoanAmount,
            tenureDays: parsedTenureDays,
            interestRate,
            totalRepayment,
            status: LoanApplication_1.LoanStatus.APPLIED, // direct to applied
        });
        await loanApplication.save();
        res.status(201).json({ message: 'Loan application submitted successfully', loanApplication });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.applyLoan = applyLoan;
const getMyLoans = async (req, res) => {
    try {
        const userId = req.user?.id;
        const loans = await LoanApplication_1.default.find({ userId }).sort({ createdAt: -1 });
        res.status(200).json(loans);
    }
    catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
exports.getMyLoans = getMyLoans;
