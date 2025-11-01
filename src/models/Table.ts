import mongoose, { Schema, Document } from 'mongoose';
import { ISupplier } from './Supplier';

export interface ITable extends Document {
  tableNumber: string;
  capacity: number;
  hourlyRate: number;
  // The '?' makes the supplier optional in the TypeScript interface
  supplier?: ISupplier['_id']; 
  status: 'available' | 'occupied';
  checkInTime: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TableSchema: Schema = new Schema({
  tableNumber: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true, min: 1 },
  hourlyRate: { type: Number, required: true, min: 0 },
  // --- THIS IS THE KEY CHANGE ---
  // The supplier field is no longer required for a table to be created.
  supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: false },
  status: { 
    type: String, 
    enum: ['available', 'occupied'], 
    default: 'available' 
  },
  checkInTime: { type: Date, default: null }
}, {
  timestamps: true
});

export default mongoose.models.Table || mongoose.model<ITable>('Table', TableSchema);