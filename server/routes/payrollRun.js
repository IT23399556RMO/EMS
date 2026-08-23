import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

// import everything so we can inspect types at runtime
import * as ctrl from '../controllers/payrollRunController.js';

const router = express.Router();

// debug log (will print when server starts / route module loads)
console.log('*** payrollRunController exports keys:', Object.keys(ctrl));
console.log('types:', {
  createPayrollRun: typeof ctrl.createPayrollRun,
  listPayrollRuns: typeof ctrl.listPayrollRuns,
  getPayrollRun: typeof ctrl.getPayrollRun,
  finalizePayrollRun: typeof ctrl.finalizePayrollRun,
  approvePayrollRun: typeof ctrl.approvePayrollRun,
  markPaidPayrollRun: typeof ctrl.markPaidPayrollRun,
  defaultExport: typeof ctrl.default
});

// simple health/test endpoint (no auth)
router.get('/_selftest', (req, res) => {
  return res.status(200).json({ ok: true, exports: Object.keys(ctrl), types: {
    createPayrollRun: typeof ctrl.createPayrollRun,
    defaultExport: typeof ctrl.default
  }});
});

// helper to call controller with guard
const callIfFunction = (fn, name) => {
  return async (req, res, next) => {
    try {
      if (typeof fn !== 'function') {
        console.error(`Handler ${name} is not a function — type:`, typeof fn, 'value:', fn);
        return res.status(500).json({ success:false, error: `Server config error: ${name} is not callable (type: ${typeof fn}).` });
      }
      // call and let controller handle response
      await fn(req, res, next);
    } catch (err) {
      next(err);
    }
  };
};

// use the guarded wrappers (so we get clear JSON error if not a function)
router.post('/', authMiddleware, callIfFunction(ctrl.createPayrollRun, 'createPayrollRun'));

router.get('/', authMiddleware, callIfFunction(ctrl.listPayrollRuns, 'listPayrollRuns'));
router.get('/:id', authMiddleware, callIfFunction(ctrl.getPayrollRun, 'getPayrollRun'));

router.post('/:id/finalize', authMiddleware, callIfFunction(ctrl.finalizePayrollRun, 'finalizePayrollRun'));
router.post('/:id/approve', authMiddleware, callIfFunction(ctrl.approvePayrollRun, 'approvePayrollRun'));
router.post('/:id/paid', authMiddleware, callIfFunction(ctrl.markPaidPayrollRun, 'markPaidPayrollRun'));

router.put('/:id', authMiddleware, callIfFunction(ctrl.updatePayrollRun, 'updatePayrollRun'));
router.delete('/:id', authMiddleware, callIfFunction(ctrl.deletePayrollRun, 'deletePayrollRun'));

export default router;