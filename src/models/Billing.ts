import mongoose, { Schema, Document } from 'mongoose';
import { ISupplier } from './Supplier';

export interface IBilling extends Document {
  tableId: string;
  tableName: string;
  capacity: number;
  supplier: ISupplier['_id']; // Reference to Supplier model
  supplierName: string; // Store supplier name for display purposes
  checkInTime: Date;
  checkOutTime: Date;
  duration: number;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const BillingSchema: Schema = new Schema({
  tableId: { type: String, required: true },
  tableName: { type: String, required: true },
  capacity: { type: Number, required: true },
  supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  supplierName: { type: String, required: true }, // Store supplier name for display
  checkInTime: { type: Date, required: true },
  checkOutTime: { type: Date, required: true },
  duration: { type: Number, required: true },
  amount: { type: Number, required: true }
}, {
  timestamps: true
});

export default mongoose.models.Billing || mongoose.model<IBilling>('Billing', BillingSchema);