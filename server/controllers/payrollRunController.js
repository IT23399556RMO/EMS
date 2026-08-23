import PayrollRun from '../models/PayrollRun.js';
import Salary from '../models/Salary.js';
import Employee from '../models/Employee.js';
import mongoose from 'mongoose';

export const createPayrollRun = async (req, res) => {
  try {
    const { name, month, payDate, department, items } = req.body;

    if (!month) return res.status(400).json({ success: false, error: 'Missing "month" in request body (expected YYYY-MM or ISO date).' });
    if (!payDate) return res.status(400).json({ success: false, error: 'Missing "payDate" in request body.' });
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'No items provided. Select at least one employee.' });
    }

    let m;
    if (typeof month === 'string' && /^\d{4}-\d{2}$/.test(month)) {
      const [y, mo] = month.split('-').map(Number);
      m = new Date(Date.UTC(y, mo - 1, 1));
    } else {
      m = new Date(month);
      if (isNaN(m.getTime())) return res.status(400).json({ success: false, error: 'Invalid month format. Use YYYY-MM or date string.' });
      m.setUTCDate(1); m.setUTCHours(0,0,0,0);
    }

    const pd = new Date(payDate);
    if (isNaN(pd.getTime())) return res.status(400).json({ success: false, error: 'Invalid payDate format. Use YYYY-MM-DD or valid date string.' });

    const createdBy = req.user && req.user._id ? req.user._id : null;
    if (!createdBy) {
      console.warn('createPayrollRun: req.user not set; createdBy will be null.');
    }

    const validItems = [];
    for (const it of items) {
      if (!it || !it.employeeId) continue;
      const basic = Number(it.basicSalary || 0);
      const allowances = Number(it.allowances || 0);
      const deductions = Number(it.deductions || 0);

      const exists = await Employee.exists({ _id: it.employeeId });
      if (!exists) {
        console.warn(`createPayrollRun: employee not found ${it.employeeId} — skipping`);
        continue;
      }

      // Use 'new' to construct ObjectId (compatible across mongoose/node versions)
      validItems.push({
        employeeId: new mongoose.Types.ObjectId(it.employeeId),
        basicSalary: basic,
        allowances,
        deductions,
        netSalary: basic + allowances - deductions,
        note: it.note || ''
      });
    }

    if (validItems.length === 0) {
      return res.status(400).json({ success: false, error: 'After validation, no valid employees found in items (check employee IDs).' });
    }

    const run = new PayrollRun({
      name: name || `Payroll ${m.getUTCFullYear()}-${String(m.getUTCMonth() + 1).padStart(2, '0')}`,
      month: m,
      payDate: pd,
      department: department || null,
      createdBy,
      items: validItems
    });

    await run.save();
    return res.status(201).json({ success: true, payrollRun: run });
  } catch (err) {
    console.error('createPayrollRun error:', err && err.stack ? err.stack : err);
    const message = err && err.message ? err.message : 'Failed to create payroll run (server error)';
    return res.status(500).json({ success: false, error: message });
  }
};

export const listPayrollRuns = async (req, res) => {
  try {
    const { month, department } = req.query;
    const filter = {};
    if (month) {
      if (/^\d{4}-\d{2}$/.test(month)) {
        const [y, mo] = month.split('-').map(Number);
        const m = new Date(Date.UTC(y, mo - 1, 1));
        filter.month = m;
      } else {
        const m = new Date(month);
        if (!isNaN(m.getTime())) { m.setUTCDate(1); m.setUTCHours(0,0,0,0); filter.month = m; }
      }
    }
    if (department) filter.department = department;

    const runs = await PayrollRun.find(filter)
      .populate('department', 'dep_name')
      .populate('createdBy', 'name')
      .sort({ month: -1, createdAt: -1 });

    return res.status(200).json({ success: true, runs });
  } catch (err) {
    console.error('listPayrollRuns error:', err);
    return res.status(500).json({ success: false, error: 'Failed to list payroll runs' });
  }
};

export const getPayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const run = await PayrollRun.findById(id)
      .populate({
        path: 'items.employeeId',
        populate: [
          { path: 'userId', select: 'name profileImage' },
          { path: 'department', select: 'dep_name' }
        ]
      })
      .populate('department', 'dep_name')
      .populate('createdBy', 'name');

    if (!run) return res.status(404).json({ success: false, error: 'Payroll run not found' });
    return res.status(200).json({ success: true, payrollRun: run });
  } catch (err) {
    console.error('getPayrollRun error:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch payroll run' });
  }
};

export const finalizePayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const run = await PayrollRun.findById(id);
    if (!run) return res.status(404).json({ success: false, error: 'Payroll run not found' });
    if (run.status !== 'draft') return res.status(400).json({ success: false, error: 'Only draft runs can be finalized' });

    const docs = run.items.map(it => ({
      employeeId: it.employeeId,
      basicSalary: it.basicSalary,
      allowances: it.allowances,
      deductions: it.deductions,
      netSalary: it.netSalary,
      month: run.month,
      payDate: run.payDate,
      payrollRunId: run._id
    }));

    let insertedCount = 0;
    try {
      const inserted = await Salary.insertMany(docs, { ordered: false });
      insertedCount = inserted.length;
    } catch (err) {
      if (err && Array.isArray(err.insertedDocs)) {
        insertedCount = err.insertedDocs.length;
      } else if (err && err.code === 11000) {
        console.warn('finalizePayrollRun duplicate key:', err.message);
      } else {
        console.warn('finalizePayrollRun insertMany error (non-fatal):', err && err.message ? err.message : err);
      }
    }

    run.status = 'finalized';
    run.updatedAt = Date.now();
    await run.save();

    return res.status(200).json({ success: true, insertedCount, message: `Finalized. ${insertedCount} salary records created.` });
  } catch (err) {
    console.error('finalizePayrollRun error:', err);
    return res.status(500).json({ success: false, error: 'Failed to finalize payroll run' });
  }
};

export const approvePayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const run = await PayrollRun.findById(id);
    if (!run) return res.status(404).json({ success: false, error: 'Payroll run not found' });
    run.status = 'approved';
    run.updatedAt = Date.now();
    await run.save();
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('approvePayrollRun error:', err);
    return res.status(500).json({ success: false, error: 'Failed to approve run' });
  }
};

export const markPaidPayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const run = await PayrollRun.findById(id);
    if (!run) return res.status(404).json({ success: false, error: 'Payroll run not found' });
    run.status = 'paid';
    run.updatedAt = Date.now();
    await run.save();
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('markPaidPayrollRun error:', err);
    return res.status(500).json({ success: false, error: 'Failed to mark run paid' });
  }
};

export const updatePayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, month, payDate, department, items } = req.body;

    const run = await PayrollRun.findById(id);
    if (!run) return res.status(404).json({ success:false, error:'Payroll run not found' });
    if (run.status !== 'draft') return res.status(400).json({ success:false, error:'Only draft runs can be edited' });

    // validate month/payDate same as create
    if (month) {
      // parse like in createPayrollRun
      const m = typeof month === 'string' && /^\d{4}-\d{2}$/.test(month)
        ? new Date(Date.UTC(...month.split('-').map(Number).map((v,i)=> i===1? v-1: v)))
        : new Date(month);
      if (isNaN(m.getTime())) return res.status(400).json({success:false, error:'Invalid month'});
      run.month = m;
    }
    if (payDate) {
      const pd = new Date(payDate);
      if (isNaN(pd.getTime())) return res.status(400).json({success:false, error:'Invalid payDate'});
      run.payDate = pd;
    }
    if (name !== undefined) run.name = name;
    if (department !== undefined) run.department = department || null;

    if (Array.isArray(items)) {
      // validate items similarly to creation (ensure employee exists)
      const newItems = [];
      for (const it of items) {
        if (!it || !it.employeeId) continue;
        const exists = await Employee.exists({ _id: it.employeeId });
        if (!exists) continue;
        newItems.push({
          employeeId: mongoose.Types.ObjectId(it.employeeId),
          basicSalary: Number(it.basicSalary || 0),
          allowances: Number(it.allowances || 0),
          deductions: Number(it.deductions || 0),
          netSalary: Number(it.basicSalary || 0) + Number(it.allowances || 0) - Number(it.deductions || 0),
          note: it.note || ''
        });
      }
      run.items = newItems;
    }

    run.updatedAt = Date.now();
    await run.save();
    return res.status(200).json({ success:true, payrollRun: run });
  } catch (err) {
    console.error('updatePayrollRun error', err);
    return res.status(500).json({ success:false, error:'Failed to update payroll run' });
  }
};

export const deletePayrollRun = async (req, res) => {
  try {
    const { id } = req.params;
    const run = await PayrollRun.findById(id);
    if (!run) return res.status(404).json({ success:false, error:'Payroll run not found' });
    if (run.status !== 'draft') return res.status(400).json({ success:false, error:'Only draft runs can be deleted' });

    await PayrollRun.findByIdAndDelete(id);
    return res.status(200).json({ success:true, message: 'Payroll run deleted' });
  } catch (err) {
    console.error('deletePayrollRun error', err);
    return res.status(500).json({ success:false, error:'Failed to delete payroll run' });
  }
};

