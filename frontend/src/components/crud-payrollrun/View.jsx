import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Link } from 'react-router-dom'
import { useParams, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import { getItemColumns, computeTotals } from "../../utils/PayrollRunItemHelper";
import { FaSearch, FaRegMoneyBillAlt } from "react-icons/fa";

export default function ViewPayrollRun() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [run, setRun] = useState(null);
  const [items, setItems] = useState([]); // local editable copy of run.items
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editable, setEditable] = useState(false);

  const loadRun = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/payroll-run/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      if (res.data && res.data.success) {
        const r = res.data.payrollRun;
        setRun(r);
        // normalize item shape for table / editing
        const mapped = (r.items || []).map((it, idx) => ({
          ...it,
          sno: idx + 1,
          employeeName: it.employeeId?.userId?.name || it.employeeId?.name || "",
          basicSalary: it.basicSalary ?? 0,
          allowances: it.allowances ?? 0,
          deductions: it.deductions ?? 0,
          netSalary: it.netSalary ?? (Number(it.basicSalary || 0) + Number(it.allowances || 0) - Number(it.deductions || 0)),
          note: it.note || ""
        }));
        setItems(mapped);
        setEditable(r.status === "draft");
      } else {
        alert(res.data?.error || "Failed to load payroll run");
      }
    } catch (err) {
      console.error("loadRun", err);
      alert("Failed to load payroll run");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadRun();
    // eslint-disable-next-line
  }, [id]);

  // handlers for columns (passed to helper)
  const handleFieldChange = (employeeId, field, value) => {
    setItems(prev => prev.map(it => {
      const empId = it.employeeId?._id || it.employeeId;
      if (String(empId) !== String(employeeId)) return it;
      const copy = { ...it, [field]: (field === "note" ? value : Number(value || 0)) };
      // recalc netSalary
      copy.netSalary = Number(copy.basicSalary || 0) + Number(copy.allowances || 0) - Number(copy.deductions || 0);
      return copy;
    }));
  };

  const handleViewEmployee = (employeeId) => {
    if (!employeeId) return;
    navigate(`/admin-dashboard/employee/${employeeId}`);
  };

  const handlePayslip = (employeeId) => {
    alert("Payslip export not implemented — implement server-side PDF or client-side template.");
  };

  const saveChanges = async () => {
    if (!run) return;
    if (!editable) {
      alert("Run is not editable (only draft runs can be edited).");
      return;
    }
    setSaving(true);
    try {
      // build items to send back (employeeId, basicSalary, allowances, deductions, note)
      const payloadItems = items.map(it => ({
        employeeId: it.employeeId?._id || it.employeeId,
        basicSalary: Number(it.basicSalary || 0),
        allowances: Number(it.allowances || 0),
        deductions: Number(it.deductions || 0),
        note: it.note || ''
      }));

      const normalizedMonth = run.month ? (new Date(run.month).toISOString().slice(0,7)) : "";

      const res = await axios.put(`http://localhost:5000/api/payroll-run/${run._id}`, {
        name: run.name,
        month: normalizedMonth,
        payDate: run.payDate ? (new Date(run.payDate).toISOString().split("T")[0]) : "",
        department: run.department?._id || run.department || "",
        items: payloadItems
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });

      if (res.data && res.data.success) {
        alert("Saved changes");
        await loadRun();
      } else {
        alert(res.data?.error || "Save failed");
      }
    } catch (err) {
      console.error("saveChanges", err);
      alert(err.response?.data?.error || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  // CSV export
  const exportCSV = () => {
    if (!items || !items.length) {
      alert("No items to export");
      return;
    }
    const headers = ["No","EmployeeName","EmployeeId","BasicSalary","Allowances","Deductions","NetSalary","Note"];
    const rows = items.map((it, idx) => {
      const emp = it.employeeId || {};
      const empName = emp?.userId?.name || emp?.name || "";
      const empExternalId = emp?.employeeId || emp?._id || "";
      return [
        idx + 1,
        empName,
        empExternalId,
        it.basicSalary || 0,
        it.allowances || 0,
        it.deductions || 0,
        it.netSalary || 0,
        it.note ? `="${String(it.note).replace(/"/g, '""')}"` : ''
      ];
    });
    const csvLines = [headers.join(",")].concat(rows.map(r => r.map(v => {
      if (v === null || v === undefined) return "";
      if (typeof v === "number") return String(v);
      const s = String(v);
      if (s.includes(",") || s.includes("\n") || s.startsWith("=") || s.startsWith("+")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    }).join(",")));
    const csv = csvLines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payrollrun_${run?._id || id}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const totals = useMemo(() => computeTotals(items), [items]);

  if (loading) return <div className="p-6">Loading payroll run...</div>;
  if (!run) return <div className="p-6">Payroll run not found.</div>;

  const columns = getItemColumns({
    onFieldChange: handleFieldChange,
    onViewEmployee: handleViewEmployee,
    onPayslip: handlePayslip,
    editable
  });

  const displayMonth = run.month ? (() => {
    const d = new Date(run.month);
    return `${d.getFullYear()}-${d.toLocaleString("en-US", { month: "long" })}`;
  })() : "—";

  const displayPayDate = run.payDate ? (new Date(run.payDate).toISOString().split("T")[0]) : "—";

  return (
    <div>


      {/* Headbar section */}
      <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
        <h3 className="text-white">View Payroll Run Information : {run.name}</h3>
        <div className="items-center flex space-x-6">
          <div id="bt_section" className='relative'>
              <Link to="/admin-dashboard/payrollrun-add" className="p-1 bg-black border-2 border-white rounded-full block float-right text-blue-400 hover:text-teal-300">
                <FaRegMoneyBillAlt/>
              </Link>
              <p id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">Add new pay-roll</p>
          </div>
          <div className="bg-black relative flex items-center rounded-lg px-2 space-x-1">
            <FaSearch className="text-white" />
            <input placeholder="Search - Employee name"
              className="my-1 px-2 border rounded-r w-80"/>
          </div>
        </div>
      </div>

      {/* Top information section */}
      <div className="bg-white rounded shadow p-1 px-6">
        <div className="flex justify-between items-start">
          <div className="flex justify-between text-sm text-gray-600 px-6 space-x-10 border">
            <div>
              <div className="flex justify-between space-x-1"><p> • Month : </p><span className="capitalize font-medium"> {displayMonth} </span></div>
              <div className="flex justify-between space-x-1"><p> • Pay Date : </p><span className="capitalize font-medium"> {displayPayDate} </span></div>
              <div className="flex justify-between space-x-1"><p> • Department : </p><span className="capitalize font-medium"> {run.department?.dep_name || "All"} </span></div>
            </div>
            <div>
              <div className="flex justify-between space-x-1"><p> • Status :     </p><span className="capitalize font-medium"> {run.status} </span></div>
              <div className="flex justify-between space-x-1"><p> • Created by : </p><span className="capitalize font-medium"> {run.createdBy?.name ? <>{run.createdBy.name}</> : null} </span></div>
              <div className="flex justify-between space-x-1"><p> • Created at : </p><span className="capitalize font-medium"> {run.createdAt ? <>{new Date(run.createdAt).toLocaleString()}</> : null} </span></div>
            </div>
            <div>
              <div className="flex justify-between space-x-1"><p> • Employees :     </p><span className="capitalize font-medium"> {items.length} </span></div>
              <div className="flex justify-between space-x-1"><p> • Total Net :     </p><span className="capitalize font-medium"> LKR {totals.netTotal} </span></div>
            </div>
            <div>
              <div className="flex justify-between space-x-1"><p> • Basic :     </p><span className="capitalize font-medium"> LKR {totals.basicTotal} </span></div>
              <div className="flex justify-between space-x-1"><p> • Allowances :</p><span className="capitalize font-medium"> LKR {totals.allowancesTotal} </span></div>
              <div className="flex justify-between space-x-1"><p> • Deductions :</p><span className="capitalize font-medium"> LKR {totals.deductionsTotal} </span></div>              
            </div>
          </div>

          <div className="flex items-center space-x-2">
    
            <button onClick={exportCSV} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">Export CSV</button>

            {editable ? (
              <button onClick={saveChanges} disabled={saving} className="px-4 py-1 border border-2 border-blue-200 rounded text-white text-xs bg-blue-600 hover:border-blue-400">
                {saving ? "Saving…" : "Save Changes"}
              </button>
            ) : null}

            <button onClick={() => navigate('/admin-dashboard/payrollrun-list')} className="px-4 py-1 border border-2 border-gray-200 rounded text-xs hover:border-gray-300">Back</button>
          </div>
        </div>



      </div>

      {/* Items table */}
      <div className="p-4 px-6">
        <DataTable columns={columns} data={items} pagination
          highlightOnHover pointerOnHover striped persistTableHead/>
      </div>
    </div>
  );
}