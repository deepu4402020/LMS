import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import User, { Role } from '../models/User';
import LoanApplication, { LoanStatus } from '../models/LoanApplication';
import Payment from '../models/Payment';

// SALES MODULE: Get borrowers who registered but haven't applied
export const getSalesLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const borrowers = await User.find({ role: Role.BORROWER });
    const borrowersWithLoans = await LoanApplication.distinct('userId');
    
    // Users without loans
    const leads = borrowers.filter(b => !borrowersWithLoans.some(id => id.toString() === b._id.toString()));
    
    res.status(200).json(leads);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// SANCTION MODULE
export const getSanctionLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await LoanApplication.find({ status: LoanStatus.APPLIED }).populate('userId', 'name email');
    res.status(200).json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const processSanction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body; // action: 'APPROVE' or 'REJECT'

    const loan = await LoanApplication.findById(id);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.APPLIED) {
      res.status(400).json({ message: 'Loan is not in APPLIED state' });
      return;
    }

    if (action === 'APPROVE') {
      loan.status = LoanStatus.APPROVED;
    } else if (action === 'REJECT') {
      if (!reason) {
        res.status(400).json({ message: 'Rejection reason is required' });
        return;
      }
      loan.status = LoanStatus.REJECTED;
      loan.rejectionReason = reason;
    } else {
      res.status(400).json({ message: 'Invalid action' });
      return;
    }

    await loan.save();
    res.status(200).json({ message: `Loan ${action.toLowerCase()}d successfully`, loan });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// DISBURSEMENT MODULE
export const getDisbursementLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await LoanApplication.find({ status: LoanStatus.APPROVED }).populate('userId', 'name email');
    res.status(200).json(loans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const processDisbursement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const loan = await LoanApplication.findById(id);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.APPROVED) {
      res.status(400).json({ message: 'Loan is not in APPROVED state' });
      return;
    }

    loan.status = LoanStatus.DISBURSED;
    await loan.save();

    res.status(200).json({ message: 'Loan disbursed successfully', loan });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// COLLECTION MODULE
export const getCollectionLoans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const loans = await LoanApplication.find({ status: { $in: [LoanStatus.DISBURSED, LoanStatus.CLOSED] } }).populate('userId', 'name email');
    // For each loan, get total paid amount
    const loansWithPayments = await Promise.all(loans.map(async (loan) => {
      const payments = await Payment.find({ loanId: loan._id });
      const amountPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      return { ...loan.toObject(), amountPaid, payments };
    }));

    res.status(200).json(loansWithPayments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const processPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { utrNumber, amount, date } = req.body;

    const loan = await LoanApplication.findById(id);
    if (!loan) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (loan.status !== LoanStatus.DISBURSED) {
      res.status(400).json({ message: 'Cannot add payment to non-disbursed loan' });
      return;
    }

    // Check UTR uniqueness
    const existingPayment = await Payment.findOne({ utrNumber });
    if (existingPayment) {
      res.status(400).json({ message: 'UTR number already exists' });
      return;
    }

    const payment = new Payment({
      loanId: loan._id,
      utrNumber,
      amount: Number(amount),
      date: new Date(date)
    });
    await payment.save();

    // Check total paid amount
    const allPayments = await Payment.find({ loanId: loan._id });
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);

    // Auto-close if fully paid
    // Using a small epsilon for floating point comparison if necessary, but integers/simple floats from JS might be fine here
    if (totalPaid >= loan.totalRepayment - 0.01) {
      loan.status = LoanStatus.CLOSED;
      await loan.save();
    }

    res.status(201).json({ message: 'Payment recorded successfully', payment, loanClosed: loan.status === LoanStatus.CLOSED });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
