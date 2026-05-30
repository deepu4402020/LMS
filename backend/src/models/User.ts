import mongoose, { Document, Schema } from 'mongoose';

export enum Role {
  BORROWER = 'Borrower',
  SALES = 'Sales',
  SANCTION = 'Sanction',
  DISBURSEMENT = 'Disbursement',
  COLLECTION = 'Collection',
  ADMIN = 'Admin',
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // optional because we might want to support OAuth later, or maybe not needed for some seeds, but normally required for this app
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.BORROWER,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
