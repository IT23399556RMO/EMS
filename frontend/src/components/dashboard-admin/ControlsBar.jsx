import React from 'react';
import { FaDownload, FaCalendarAlt } from 'react-icons/fa'; 

/** * Props: 
 * * - onExportMonthlyCSV() -> function to export monthlyData CSV 
 * * - onExportDeptCSV() -> function to export employeesByDepartment CSV 
 * * - onDateRangeChange(from, to) -> optional date change handler (not implemented: placeholder) */

export default function ControlsBar({ onExportMonthlyCSV, onExportDeptCSV, onDateRangeChange }) 
{
    return ( 
        <div className="flex items-center justify-between gap-3 bg-gray-50 p-3 rounded shadow-sm">
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white px-3 py-1 rounded border">
                    <FaCalendarAlt className="text-gray-600" />
                    <div className="text-sm text-gray-700">Last 12 months</div>
                </div>
                {/* If you want a real date picker later, swap this with a date-picker component */}
            </div>
            <div className="flex items-center gap-2">
                <button onClick={onExportMonthlyCSV} title="Export monthly trend CSV"
                    className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border hover:shadow-sm text-sm" >
                    <FaDownload /> Export Months
                </button>
                <button onClick={onExportDeptCSV} title="Export employees by department CSV"
                    className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border hover:shadow-sm text-sm">
                        <FaDownload /> Export Dept
                </button>
            </div>
        </div>
    );
} 