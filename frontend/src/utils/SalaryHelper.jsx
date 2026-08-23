import axios from "axios";
import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";

export const columns = [
    { name: "No.", selector: (row) => row.sno,sortable:true, },
    { name: "Month", selector: (row) => { 
        const d = new Date(row.month)
        const y = d.getFullYear()
        const m = d.toLocaleDateString("en-US", {month: "long"})
        return `${y}-${m}`} ,
        sortable: true
    },
    { name: "Name", selector: (row) => row.employeeName,sortable:true, },
    { name: "Salary", selector: (row) => row.basicSalary, sortable:true, right:"true" },
    { name: "Allowance", selector: (row) => row.allowances, sortable:true, right:"true" },
    { name: "Deductions", selector: (row) => row.deductions, sortable:true, right:"true" },
    { name: "Total", selector: (row) => row.netSalary, sortable:true, right:"true" },

    { name: "Pay Date", selector: (row) => new Date(row.payDate).toISOString().split("T")[0],
        sortable:true, right:"true" },
];

export const columnsEmpView = [
    { name: "No.", selector: (row) => row.sno,sortable:true, },
    { name: "Month", selector: (row) => { 
        const d = new Date(row.month)
        const y = d.getFullYear()
        const m = d.toLocaleDateString("en-US", {month: "long"})
        return `${y}-${m}`} ,
        sortable: true
    },
    { name: "Salary", selector: (row) => row.basicSalary, sortable:true, right:"true" },
    { name: "Allowance", selector: (row) => row.allowances, sortable:true, right:"true" },
    { name: "Deductions", selector: (row) => row.deductions, sortable:true, right:"true" },
    { name: "Total", selector: (row) => row.netSalary, sortable:true, right:"true" },

    { name: "Pay Date", selector: (row) => new Date(row.payDate).toISOString().split("T")[0],
        sortable:true, right:"true" },
];