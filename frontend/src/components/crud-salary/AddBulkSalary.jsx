import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AddBulkSalary = () => {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState([]); // array of { employeeId, basicSalary, allowances, deductions }
  const [month, setMonth] = useState("");
  const [payDate, setPayDate] = useState("");
  const [basicSalary, setBasicSalary] = useState("");
  const [allowances, setAllowances] = useState("");
  const [deductions, setDeductions] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/employee`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        // Expect res.data.employees or res.data
        const list = res.data.employees || res.data || [];
        setEmployees(list);
      } catch (err) {
        console.error("fetch employees error", err);
        alert("Failed to load employees");
      }
    };
    fetchEmployees();
  }, []);

  const toggleSelect = (emp) => {
    const exists = selected.find(s => s.employeeId === emp._id);
    if (exists) {
      setSelected(prev => prev.filter(s => s.employeeId !== emp._id));
    } else {
      setSelected(prev => [...prev, {
        employeeId: emp._id,
        basicSalary: basicSalary || (emp.salary || 0),
        allowances: allowances || 0,
        deductions: deductions || 0
      }]);
    }
  };

  // update per-row value
  const updateRow = (employeeId, field, value) => {
    setSelected(prev => prev.map(r => r.employeeId === employeeId ? { ...r, [field]: value } : r));
  };

  const handleSubmit = async () => {
    if (!month || !payDate || selected.length === 0) {
      alert("Please select month, pay date and at least one employee");
      return;
    }

    setLoading(true);
    try {
      const salaries = selected.map(s => ({
        employeeId: s.employeeId,
        basicSalary: Number(s.basicSalary || 0),
        allowances: Number(s.allowances || 0),
        deductions: Number(s.deductions || 0),
        month, // e.g. "2024-08" or full date; server will normalize
        payDate
      }));

      const res = await axios.post(`http://localhost:5000/api/salary/bulk`, { salaries }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });

      if (res.data && res.data.success) {
        setMessage(res.data.message || `Inserted ${res.data.insertedCount || 0}`);
        // Navigate to salary list (adjust route if different)
        navigate("/admin-dashboard/salary");
      } else {
        alert(res.data?.error || "Bulk add failed");
      }
    } catch (err) {
      console.error("bulk add error", err);
      alert(err.response?.data?.error || "Bulk add failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
        {/* Headbar section */}
        <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
            <h3 className="text-white">Bulk - Add Salary Informatin</h3>
        </div>
        {/* Form section */}
        <div className="p-6">
            <div className="bg-white p-4 rounded shadow">
                <h3 className="my_font_family font-bold mb-6">Bulk - add salary information</h3>

                <div className="flex gap-3 items-center mb-3">
                    <label className="text-sm">Month</label>
                    <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="border px-2 py-1 rounded"/>
                    <label className="text-sm">Pay Date</label>
                    <input type="date" value={payDate} onChange={e => setPayDate(e.target.value)} className="border px-2 py-1 rounded"/>
                </div>

                <div className="flex gap-3 mb-4">
                    <input placeholder="Basic salary (default)" value={basicSalary} onChange={e => setBasicSalary(e.target.value)} className="border px-2 py-1 rounded w-40" />
                    <input placeholder="Allowances" value={allowances} onChange={e => setAllowances(e.target.value)} className="border px-2 py-1 rounded w-32" />
                    <input placeholder="Deductions" value={deductions} onChange={e => setDeductions(e.target.value)} className="border px-2 py-1 rounded w-32" />
                </div>

                <div className="mb-3 text-sm text-gray-600">Click employees to toggle selection. Per-row values can be edited below.</div>

                <div className="max-h-72 overflow-y-auto border rounded p-2 mb-4">
                {employees.map(emp => {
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
                            <input type="number" className="w-20 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.basicSalary || ''}
                                onChange={e => updateRow(emp._id, 'basicSalary', e.target.value)} />
                            <input type="number" className="w-20 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.allowances || ''}
                                onChange={e => updateRow(emp._id, 'allowances', e.target.value)} />
                            <input type="number" className="w-20 border px-2 py-1 rounded" value={selected.find(s => s.employeeId === emp._id)?.deductions || ''}
                                onChange={e => updateRow(emp._id, 'deductions', e.target.value)} />
                        </div>
                        )}
                    </div>
                    );
                })}
                </div>

                <div className="flex items-center gap-3">
                    <button disabled={loading} onClick={handleSubmit} className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                        {loading ? 'Adding…' : 'Add Salaries'}
                    </button>
                    <button onClick={() => navigate('/admin-dashboard/salary-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">Cancel</button>
                    {message && <div className="ml-4 text-sm text-green-600">{message}</div>}
                </div>
            </div>
        </div>
    </div>
  );
};

export default AddBulkSalary;