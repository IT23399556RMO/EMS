import React from "react";
import { FaTicketAlt, FaUserTie } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

/**
 * getItemColumns({ onFieldChange, onViewEmployee, onPayslip, editable })
 * - onFieldChange(employeeId, field, value)
 * - onViewEmployee(employeeId)
 * - onPayslip(employeeId)
 * - editable: boolean (if true, render inputs for numeric fields)
 */
export const getItemColumns = ({ onFieldChange = () => {}, onViewEmployee = () => {}, onPayslip = () => {}, editable = false } = {}) => {

  const EmployeeCell = ({ row }) => {
    const emp = row.employeeId || {};
    const name = emp?.userId?.name || emp?.name || "—";
    const profile = emp?.userId?.profileImage ? `http://localhost:5000/uploads/${emp.userId.profileImage}` : null;
    const externalId = emp?.employeeId || emp?._id || "";
    return (
      <div className="flex items-center space-x-2">
        {profile ? <img src={profile} alt={name} className="w-10 h-10 rounded-full object-cover" /> : null}
        <div>
          <div className="font-medium">{name}</div>
          <div className="text-xs text-gray-500">{externalId}</div>
        </div>
      </div>
    );
  };

  const ActionCell = ({ row }) => {
    const empId = row.employeeId?._id || row.employeeId;
    return (
      <div className="flex space-x-1">
        <div id="bt_section">
              <button id="bt_button" className="px-2 py-1 bg-white text-orange-600 border-2 border-orange-200 hover:border-pink-700"
                onClick={() => onViewEmployee(empId)}> <FaUserTie/> </button>
              <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>View employee</p></div>
          </div>
          <div id="bt_section">
              <button id="bt_button" className="px-2 py-1 bg-white text-yellow-600 border-2 border-yellow-200 hover:border-pink-700"
                onClick={() => onPayslip(empId)}> <FaTicketAlt/> </button>
              <div id="bt_text" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white"><p>Pay-slip</p></div>
          </div>
      </div>
    );
  };

  // helper render for numeric cell (editable or read-only)
  const numericCell = (row, field) => {
    const empId = row.employeeId?._id || row.employeeId;
    const value = row[field] ?? 0;
    if (!editable) return <div>{value}</div>;
    return (
      <input type="number" value={value}
        onChange={(e) => onFieldChange(empId, field, e.target.value)}
        className="w-24 border px-2 py-1 rounded text-sm"
      />
    );
  };

  return [
    { name: "No.", selector: row => row.sno, sortable: true },
    { name: "Employee", selector: row => row.employeeName, sortable: true, width:'250px',
        cell: row => <EmployeeCell row={row} /> },
    { name: "Basic", selector: row => row.basicSalary ,
        cell: row => numericCell(row, "basicSalary") },
    { name: "Allowances", selector: row => row.allowances ,
        cell: row => numericCell(row, "allowances") },
    { name: "Deductions", selector: row => row.deductions ,
        cell: row => numericCell(row, "deductions") },
    { name: "Net", selector: row => row.netSalary ,
        cell: row => <div>{row.netSalary ?? ((Number(row.basicSalary || 0) + Number(row.allowances || 0)) - Number(row.deductions || 0))}</div> },
    { name: "Note", selector: row => row.note || "—",
        cell: row => editable ? (<input type="text" className="w-32 border px-2 py-1 rounded text-sm" value={row.note || ""}
        onChange={(e) => onFieldChange(row.employeeId?._id || row.employeeId, "note", e.target.value)} />) : (row.note || "—") },
    { name: "Action", selector: row => row.action, center: "true", cell: row => <ActionCell row={row} /> }
  ];
};

/**
 * computeTotals(items)
 * returns { basicTotal, allowancesTotal, deductionsTotal, netTotal }
 */
export const computeTotals = (items = []) => {
    let basicTotal = 0, allowancesTotal = 0, deductionsTotal = 0, netTotal = 0;
    for (const it of items) {
      const basic = Number(it.basicSalary || 0);
      const allowances = Number(it.allowances || 0);
      const deductions = Number(it.deductions || 0);
      const net = Number(it.netSalary ?? (basic + allowances - deductions));
      basicTotal += basic;
      allowancesTotal += allowances;
      deductionsTotal += deductions;
      netTotal += net;
    }
    return { basicTotal, allowancesTotal, deductionsTotal, netTotal };
};