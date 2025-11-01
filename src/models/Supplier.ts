import mongoose, { Schema, Document } from 'mongoose';

export interface ISupplier extends Document {
  name: string;
  contact: string;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  contact: { type: String, required: true },
  // The imageUrl is no longer required and will default to an empty string.
  // The backend will populate this if an image is uploaded.
  imageUrl: { type: String, default: '' }
}, {
  timestamps: true
});

export default mongoose.models.Supplier || mongoose.model<ISupplier>('Supplier', SupplierSchema);