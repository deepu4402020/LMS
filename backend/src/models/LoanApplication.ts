import mongoose, { Document, Schema } from 'mongoose';

export enum EmploymentMode {
  SALARIED = 'Salaried',
  SELF_EMPLOYED = 'Self-Employed',
  UNEMPLOYED = 'Unemployed',
}

export enum LoanStatus {
  PENDING = 'PENDING', // Initial state when draft created
  APPLIED = 'APPLIED', // After user clicks "Apply"
  APPROVED = 'APPROVED', // Sanctioned
  REJECTED = 'REJECTED', // Rejected by Sanction
  DISBURSED = 'DISBURSED', // Funds released
  CLOSED = 'CLOSED', // Paid off
}

export interface ILoanApplication extends Document {
  userId: mongoose.Types.ObjectId;
  panNumber: string;
  dob: Date;
  monthlySalary: number;
  employmentMode: EmploymentMode;
  salarySlipUrl: string;
  loanAmount: number;
  tenureDays: number;
  interestRate: number; // e.g., 12
  totalRepayment: number;
  status: LoanStatus;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LoanApplicationSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    panNumber: { type: String, required: true },
    dob: { type: Date, required: true },
    monthlySalary: { type: Number, required: true },
    employmentMode: {
      type: String,
      enum: Object.values(EmploymentMode),
      required: true,
    },
    salarySlipUrl: { type: String, required: true },
    loanAmount: { type: Number, required: true, min: 50000, max: 500000 },
    tenureDays: { type: Number, required: true, min: 30, max: 365 },
    interestRate: { type: Number, default: 12, required: true },
    totalRepayment: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(LoanStatus),
      default: LoanStatus.PENDING,
      required: true,
    },
    rejectionReason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<ILoanApplication>(
  'LoanApplication',
  LoanApplicationSchema
);
