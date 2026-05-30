import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import LoanApplication, { EmploymentMode, LoanStatus } from '../models/LoanApplication';

const calculateAge = (dob: Date) => {
  const diff_ms = Date.now() - dob.getTime();
  const age_dt = new Date(diff_ms);
  return Math.abs(age_dt.getUTCFullYear() - 1970);
};

export const applyLoan = async (req: AuthRequest, res: Response): Promise<void> => {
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
    if (employmentMode === EmploymentMode.UNEMPLOYED) {
      res.status(400).json({ message: 'BRE Rejected: Applicant cannot be Unemployed' });
      return;
    }

    // Calculate Repayment
    const interestRate = 12; // 12% p.a. fixed
    const simpleInterest = (parsedLoanAmount * interestRate * parsedTenureDays) / (365 * 100);
    const totalRepayment = parsedLoanAmount + simpleInterest;

    const loanApplication = new LoanApplication({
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
      status: LoanStatus.APPLIED, // direct to applied
    });

    await loanApplication.save();

    res.status(201).json({ message: 'Loan application submitted successfully', loanApplication });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getMyLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const loans = await LoanApplication.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
