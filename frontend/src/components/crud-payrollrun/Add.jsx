import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MESSAGES } from '../common/Messages';

export default function AddPayrollRun() {
  
  const [departments, setDepartments] = useState([]);
  const [department, setDepartment] = useState('');
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState([]); // { employeeId, basicSalary, allowances, deductions }
  const [month, setMonth] = useState('');
  const [payDate, setPayDate] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDeps = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/department', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setDepartments(res.data.departments || res.data || []);
      } catch (err) {
        console.error('loadDeps', err);
      }
    };
    loadDeps();
  }, []);

  const fetchEmployeesByDepartment = async (depId) => {
    try {
      // Use query param approach; server supports ?department=<id>
      const res = await axios.get('http://localhost:5000/api/employee', {
        params: depId ? { department: depId } : {},
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const list = res.data.employees || res.data || [];
      setEmployees(list);
      setSelected([]); // clear selected when changing dept
    } catch (err) {
      console.error('fetchEmployeesByDepartment', err);
      setEmployees([]);
    }
  };

  useEffect(() => {
    if (department) fetchEmployeesByDepartment(department);
    else setEmployees([]);
  }, [department]);

  const toggleSelect = (emp) => {
    const exists = selected.find(s => s.employeeId === emp._id);
    if (exists) {
      setSelected(prev => prev.filter(s => s.employeeId !== emp._id));
    } else {
      setSelected(prev => [...prev, {
        employeeId: emp._id,
        basicSalary: emp.salary || 0,
        allowances: 0,
        deductions: 0
      }]);
    }
  };

  const updateRow = (employeeId, field, value) => {
    setSelected(prev => prev.map(r => r.employeeId === employeeId ? { ...r, [field]: value } : r));
  };

  const createRun = async (finalize = false) => {
    if (!month || !payDate || selected.length === 0) {
      toast.error(MESSAGES.PAYROLL_ADD_FILL); // Please select empty fields
      return;
    }

    setLoading(true);
    try {
      // normalize month to full date string (YYYY-MM-01)
      const normalizedMonth = /^\d{4}-\d{2}$/.test(month) ? `${month}-01` : month;

      const items = selected.map(s => ({
        employeeId: s.employeeId,
        basicSalary: Number(s.basicSalary || 0),
        allowances: Number(s.allowances || 0),
        deductions: Number(s.deductions || 0),
        note: s.note || ''
      }));

      const res = await axios.post('http://localhost:5000/api/payroll-run', {
        name,
        month: normalizedMonth,
        payDate,
        department,
        items
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      if (res.data && res.data.success) {
        const run = res.data.payrollRun;
        if (finalize) {
          const f = await axios.post(`http://localhost:5000/api/payroll-run/${run._id}/finalize`, {}, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          if (f.data && f.data.success) {
            alert(`Finalized: ${f.data.insertedCount || 0} salary records created.`);
          } else {
            toast.error(f.data?.error || MESSAGES.FINALIZED_FAILED); // Finalized created draft successfully
          }
        } else {
          toast.success(MESSAGES.PAYROLL_ADD_SUCCESS); // New payroll-run created (draft) successfully
        }
        setTimeout(() => navigate('/admin-dashboard/payrollrun-list'), 900);
      } else {
        toast.error(res.data?.error || MESSAGES.PAYROLL_ADD_FAILED); // Failed to create new payroll
      }
    } catch (err) {
      toast.error(err.response?.data?.error || MESSAGES.PAYROLL_ADD_FAILED); // Failed to create new payroll
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Headbar section */}
      <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
          <h3 className="text-white">Create Payroll Run</h3>
      </div>  
      {/* Form section */}
      <div className='max-w-xl p-6 m-6 mx-auto space-y-4 bg-white rounded-md shadow-md'>
          <h3 className="my_font_family font-bold">Create payroll run</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="Payroll name" className="mt-1 p-2 block w-full border rounded-md" required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Department</label>
              <select className="mt-1 p-2 block w-full border rounded-md" value={department} onChange={e => setDepartment(e.target.value)} required>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.dep_name || d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Month</label>
              <input type="month" value={month} onChange={e => setMonth(e.target.value)}
                className="mt-1 p-2 block w-full border rounded-md" required/>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Pay Date</label>
              <input type="date" value={payDate} onChange={e => setPayDate(e.target.value)}
                className="mt-1 p-2 block w-full border rounded-md" required/>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Employees (click to select)</label>
            <div className="max-h-64 overflow-y-auto border rounded p-2 mt-1">
              {employees.length === 0 ? <div className="text-sm text-gray-500">No employees for selected department</div> : employees.map(emp => {
                const isSelected = selected.some(s => s.employeeId === emp._id);
                return (
                  <div key={emp._id} className={`flex items-center justify-between p-2 mb-1 ${isSelected ? 'bg-green-50' : ''}`}>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(emp)} />
                      <div>
                        <div className="font-medium">{emp.userId?.name || emp.name || '—'}</div>
                        <div className="text-xs text-gray-500">{emp.employeeId || emp._id}</div>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="flex items-center gap-2">
                        <input type="number" className="w-24 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.basicSalary || ''} onChange={e => updateRow(emp._id, 'basicSalary', e.target.value)} />
                        <input type="number" className="w-20 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.allowances || ''} onChange={e => updateRow(emp._id, 'allowances', e.target.value)} />
                        <input type="number" className="w-20 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.deductions || ''} onChange={e => updateRow(emp._id, 'deductions', e.target.value)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-x-6">
            <button onClick={() => createRun(false)} disabled={loading} className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">{loading ? 'Saving…' : 'Create Draft Run'}</button>
            <button onClick={() => createRun(true)} disabled={loading} className="px-4 py-1 border border-2 rounded text-white text-xs bg-green-600 hover:border-gray-400">{loading ? 'Finalizing…' : 'Finalize & Create Salaries'}</button>
            <button onClick={() => navigate('/admin-dashboard/salary-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">Cancel</button>
          </div>
        </div>
    </div>
  );
}