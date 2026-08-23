import mongoose from 'mongoose';

const payrollItemSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  basicSalary: { type: Number, default: 0 },
  allowances: { type: Number, default: 0 },
  deductions: { type: Number, default: 0 },
  netSalary: { type: Number, default: 0 },
  note: { type: String, default: '' },
}, { _id: false });

const payrollRunSchema = new mongoose.Schema({
  name: { type: String },
  month: { type: Date, required: true }, // normalized to first-of-month
  payDate: { type: Date, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['draft','finalized','approved','paid'], default: 'draft' },
  items: [payrollItemSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// helpful index for quick lookups
payrollRunSchema.index({ month: 1, department: 1 });

const PayrollRun = mongoose.model('PayrollRun', payrollRunSchema);
export default PayrollRun;