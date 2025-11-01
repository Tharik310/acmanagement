import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  companyName: string;
  currency: string;
  taxRate: number;
  defaultHourlyRate: number;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema: Schema = new Schema({
  companyName: { type: String, required: true },
  currency: { type: String, default: '₹' },
  taxRate: { type: Number, default: 0 },
  defaultHourlyRate: { type: Number, default: 30 }
}, {
  timestamps: true
});

export default mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);