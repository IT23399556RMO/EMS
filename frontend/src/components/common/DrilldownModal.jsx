import React from "react";

/**
 * Generic drilldown modal used across dashboard components.
 * Props:
 *   - open: boolean
 *   - title: string
 *   - records: array
 *   - onClose: fn
 *   - loading: boolean (optional)
 *   - fetchMoreNote: string (optional)
 */
const DrilldownModal = ({ open, title, records, onClose, loading = false, fetchMoreNote = '' }) => {

  if (!open) return null;

  const renderRowCell = (rec) => {
    // Provide resilient fields for employee-like objects and leaves
    const name = rec?.name || rec?.userId?.name || rec?.employeeName || '-';
    const employeeId = rec?.employeeId || rec?.employee_id || rec?.empId || '-';
    const department = rec?.department?.dep_name || rec?.dep_name || rec?.department || '-';
    const email = rec?.userId?.email || rec?.email || '-';
    return { name, employeeId, department, email };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-40" onClick={onClose} />
      <div className="bg-white rounded-lg shadow-xl w-11/12 md:w-3/4 lg:w-2/3 z-60 p-4 overflow-auto max-h-[80vh]">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button className="text-gray-600" onClick={onClose}>Close</button>
        </div>

        {loading ? (
          <div className="py-6 text-center">Loading...</div>
        ) : (!records || records.length === 0) ? (
          <div className="py-6 text-center text-sm text-gray-600">
            No records available.
            {fetchMoreNote ? <div className="mt-2 text-xs text-gray-500">{fetchMoreNote}</div> : null}
          </div>
        ) : (
          <div className="space-y-2">
            <table className="w-full text-sm table-auto border-collapse">
              <thead>
                <tr className="text-left bg-gray-100">
                  <th className="px-2 py-1">#</th>
                  <th className="px-2 py-1">Name</th>
                  <th className="px-2 py-1">Employee ID</th>
                  <th className="px-2 py-1">Department</th>
                  <th className="px-2 py-1">Email</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => {
                  const { name, employeeId, department, email } = renderRowCell(r);
                  return (
                    <tr key={r._id || i} className="border-b last:border-b-0">
                      <td className="px-2 py-1 align-top">{i + 1}</td>
                      <td className="px-2 py-1 align-top">{name}</td>
                      <td className="px-2 py-1 align-top">{employeeId}</td>
                      <td className="px-2 py-1 align-top">{department}</td>
                      <td className="px-2 py-1 align-top">{email}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DrilldownModal;