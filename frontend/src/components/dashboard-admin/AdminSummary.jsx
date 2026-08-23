import React, { useEffect, useState, useMemo } from 'react'
import SummaryCard from './SummaryCard'
import SummaryCardsm from './SummaryCardsm'
import axios from 'axios'
import { NavLink } from 'react-router-dom';

import Notifications from '../common/Notifications'

import { FaCheckCircle, FaFileAlt, FaMoneyBillWave, FaBuilding, FaDownload,
  FaHourglassHalf, FaTimesCircle, FaUsers, FaCalendarAlt, FaBell, FaUserTie, 
  FaUserAstronaut, FaUserAltSlash, FaCalendarCheck, FaMoneyBillWaveAlt,FaMoneyCheckAlt,
  FaCalendarTimes, FaCalendarPlus, FaRegBellSlash, FaRegBell, FaRegMoneyBillAlt, FaList,
  FaCommentDots, FaListUl, FaListAlt, FaRegCalendarMinus, FaRegCalendarTimes, FaArrowAltCircleDown} from 'react-icons/fa'

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend as ReLegend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';

// shared components (use common versions)
import ShimmerSkeleton from '../common/ShimmerSkeleton';
import DrilldownModal from '../common/DrilldownModal';

import AdminSidebar from './AdminSidebar'


/* ------------------------- ControlsBar component ------------------------- */
const ControlsBar = ({ onExportMonthlyCSV, onExportDeptCSV, onOpenCalendar }) => {
  return (
    <div className="flex items-center justify-between gap-3 bg-white p-3 px-6 rounded shadow-sm -z-50">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-white px-3 py-1 rounded border">
          <FaCalendarAlt className="text-gray-600" />
          <div className="text-xs text-gray-700">Last 12 months</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onExportMonthlyCSV} title="Export monthly trend CSV"
          className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border hover:shadow-sm text-sm">
            <FaDownload/> <div className="text-xs">Export Months</div>
        </button>

        <button onClick={onExportDeptCSV} title="Export employees by department CSV"
          className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border hover:shadow-sm text-sm">
            <FaDownload /> <div className="text-xs">Export Dept</div>
        </button>

        <button onClick={onOpenCalendar} title="open calendar"
          className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white border hover:shadow-sm text-sm">
            <FaCalendarPlus /> <div className="text-xs">Calendar</div>
        </button>
      </div>
    </div>
  );
};



/* ------------------------- MiniCalendarCard component ------------------------- */
const MiniCalendarCard = ({ todayValue = 0, pendingValue = 0, open, close }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const nnyear = today.getFullYear();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const offset = firstDay.getDay(); // Sunday-first calendar
  const cells = [];

  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    cells.push(new Date(year, month, d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthName = today.toLocaleString('en-US', { month: 'long' });

  const isToday = (date) => date && date.toDateString() === new Date().toDateString();
  
  if(!open) return  null;

  return (
    <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
        <div className="flex items-center space-x-2">
          <FaCalendarAlt className="text-lg text-white/80" />
          <p className="text-[10px] uppercase tracking-[0.25em] text-white">Dashboard calendar</p>
        </div>
        <div id='bt_section' className='relative'>
          <button className="text-lg text-white/80 bg-black px-2 text-sm hover:bg-red-500 font-semibold border-2" onClick={close}>X</button>
          <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black text-black bg-white z-50"><p>Close calendar</p></div>
        </div> 
      </div>
      <div className="p-2 space-y-1 bg-white">
        <div>
          <p className="text-sm font-semibold text-slate-800">{monthName} {year}</p>
        </div>
        <div className='space-y-1 p-1 bg-white'>
          <div className="grid grid-cols-7 text-[11px] font-semibold text-slate-500">
            {weekdays.map((day) => (
              <div key={day} className="text-center py-1">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => (
              <div
                key={idx}
                className={[
                  'h-9 rounded-xl flex items-center justify-center text-sm transition',
                  day ? 'border border-slate-300 bg-white text-slate-700' : 'opacity-0',
                  isToday(day) ? 'bg-slate-100 font-bold border-slate-900 shadow-sm' : '',
                ].join(' ')}
              >
                {day ? day.getDate() : '0'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};



/* ------------------------- AdminSummary component ------------------------- */
const AdminSummary = () => {
  // state + hooks (stable order)
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(true);

  // modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalRecords, setModalRecords] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalNote, setModalNote] = useState('');

  // palette & formatter (declared before returns/hooks)
  const colors = ['#f8fafc','#dae4cd','#eec6dd','#baf1a5','#a5e4db','#6B7280'];
  const nf = new Intl.NumberFormat();

  useEffect(() => {
    const fetchSummary = async () => {
      setLoadingSummary(true);
      try {
        const resp = await axios.get('http://localhost:5000/api/dashboard/summary', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setSummary(resp.data);
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.error || err.message || 'Failed to load summary');
      } finally {
        setLoadingSummary(false);
      }
    };
    fetchSummary();
  }, []);

  // safe memo for monthlyData (hook order stable)
  const monthlyData = useMemo(() => {
    if (!summary || !Array.isArray(summary.monthlyLeaves)) return [];
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return (summary.monthlyLeaves || []).map(m => ({
      month: months[((m._id || 1) - 1) % 12],
      monthNum: m._id || 0,
      year: m.year || '',
      count: m.count || 0
    })).sort((a, b) => (a.year - b.year) || (a.monthNum - b.monthNum));
  }, [summary?.monthlyLeaves]);

  // helper: calc age
  const calcAge = (dob) => {
    if (!dob) return null;
    const d = (dob instanceof Date) ? dob : new Date(dob);
    if (isNaN(d.getTime())) return null;
    const diff = Date.now() - d.getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  };

  // percent change for last month (safe)
  const leavesMonthPercent = useMemo(() => {
    if (!monthlyData || monthlyData.length < 2) return null;
    const last = monthlyData[monthlyData.length - 1].count;
    const prev = monthlyData[monthlyData.length - 2].count || 0;
    if (prev === 0) return null;
    return ((last - prev) / prev) * 100;
  }, [monthlyData]);

  // CSV helpers
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const toCSV = (arr, headers) => {
    const headerLine = headers.map(h => escape(h)).join(',');
    const lines = arr.map(row => headers.map(h => escape(row[h])).join(','));
    return [headerLine, ...lines].join('\n');
  };
  const downloadCSV = (filename, csv) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportMonthlyCSV = () => {
    if (!monthlyData || !monthlyData.length) {
      alert('No monthly data to export');
      return;
    }
    const arr = monthlyData.map(d => ({ Month: d.month, Year: d.year, Count: d.count }));
    const csv = toCSV(arr, ['Month', 'Year', 'Count']);
    downloadCSV('monthly_leaves.csv', csv);
  };

  const handleExportDeptCSV = () => {
    if (!summary?.employeesByDepartment || !summary.employeesByDepartment.length) {
      alert('No department data to export');
      return;
    }
    const arr = summary.employeesByDepartment.map(d => ({ Department: d._id, Count: d.count }));
    const csv = toCSV(arr, ['Department', 'Count']);
    downloadCSV('employees_by_department.csv', csv);
  };

  const [openCalendar, setOpenCalendar] = useState(false);
  const handleOpenCalendar = () => {
    if(!openCalendar)
      setOpenCalendar(true)
    else
      setOpenCalendar(false)
  }

  const [openNotifications, setOpenNotifications] = useState(false);

  const handleOpenNotifications = () => {
    if(!openNotifications)
      setOpenNotifications(true)
    else
      setOpenNotifications(false)
  }

  /* -------------------------
     Drilldown helpers (server first, then client fallback)
  ------------------------- */

  const openModal = (title) => {
    setModalTitle(title);
    setModalOpen(true);
    setModalRecords([]);
    setModalNote('');
  };

  const handleDeptBarClick = async (payload) => {
    const dept = payload && (payload._id || payload.name || (payload.payload && (payload.payload._id || payload.payload.name)));
    openModal(`Employees in ${dept} department`);
    setModalLoading(true);
    setModalNote('');
    try {
      // Try server filtered fetch
      const res = await axios.get(`http://localhost:5000/api/employee?department=${encodeURIComponent(dept)}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      let recs = [];
      if (res.data) {
        if (Array.isArray(res.data)) recs = res.data;
        else if (Array.isArray(res.data.employees)) recs = res.data.employees;
        else if (Array.isArray(res.data.employee)) recs = res.data.employee;
      }

      // Attempt best-effort client filtering on returned records
      const filtered = recs.filter(emp => {
        const depName = emp?.department?.dep_name || emp?.dep_name || (emp.department && typeof emp.department === 'string' ? emp.department : '');
        return String(depName).toLowerCase() === String(dept).toLowerCase();
      });

      if (filtered.length > 0) {
        setModalRecords(filtered);
      } else if (recs.length > 0) {
        // Fallback: if server returned some records but not exact match, attempt substring match
        const tryMatch = recs.filter(emp => {
          const depName = emp?.department?.dep_name || emp?.dep_name || '';
          return String(depName).toLowerCase().includes(String(dept).toLowerCase());
        });
        setModalRecords(tryMatch.length ? tryMatch : recs);
      } else {
        // Server returned nothing useful; fetch all employees and filter client-side
        const all = await axios.get('http://localhost:5000/api/employee', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const allRecs = Array.isArray(all.data) ? all.data : (Array.isArray(all.data.employees) ? all.data.employees : []);
        const clientFiltered = allRecs.filter(emp => {
          const depName = emp?.department?.dep_name || emp?.dep_name || '';
          return String(depName).toLowerCase() === String(dept).toLowerCase();
        });
        setModalRecords(clientFiltered);
        if (!clientFiltered.length) setModalNote('No department-matching records found in client-side data.');
      }
    } catch (err) {
      // On error, fallback to client-side filtering of all employees
      console.warn('Dept drilldown server error, falling back:', err?.message || err);
      try {
        const all = await axios.get('http://localhost:5000/api/employee', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const allRecs = Array.isArray(all.data) ? all.data : (Array.isArray(all.data.employees) ? all.data.employees : []);
        const clientFiltered = allRecs.filter(emp => {
          const depName = emp?.department?.dep_name || emp?.dep_name || '';
          return String(depName).toLowerCase() === String(dept).toLowerCase();
        });
        setModalRecords(clientFiltered);
        if (!clientFiltered.length) setModalNote('No department-matching records found in client-side data.');
      } catch (err2) {
        console.error('Fallback failed:', err2);
        setModalNote('Could not fetch records. Backend may not be reachable or does not provide employee data.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handlePieClick = async (payload, label) => {
    const sliceId = payload && (payload._id || payload.name || payload.value);
    const sliceLabel = label || sliceId || 'Slice';
    openModal(`${sliceLabel} — ${sliceId}`);
    setModalLoading(true);
    setModalRecords([]);
    setModalNote('');
    try {
      // fetch all employees and filter client-side
      const res = await axios.get('http://localhost:5000/api/employee', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const allRecs = Array.isArray(res.data) ? res.data : (Array.isArray(res.data.employees) ? res.data.employees : []);
      let filtered = [];

      const idStr = String(sliceId || '').trim();

      // Age-group pattern like "18-25" or "53+"
      if (/^\d{2,}-\d{2,}$/.test(idStr) || /^\d{2,}\+$/.test(idStr)) {
        filtered = allRecs.filter(emp => {
          const age = calcAge(emp.userId?.dob || emp.dob || emp.DOB || emp.dateOfBirth);
          if (age === null) return false;
          if (idStr.endsWith('+')) {
            const min = parseInt(idStr.replace('+',''), 10);
            return age >= min;
          }
          const [minS, maxS] = idStr.split('-');
          const min = parseInt(minS, 10);
          const max = parseInt(maxS, 10);
          return age >= min && age <= max;
        });
      } else {
        // treat as gender or label
        filtered = allRecs.filter(emp => {
          const gender = (emp.gender || emp.userId?.gender || '').toString().toLowerCase();
          if (gender && gender === idStr.toLowerCase()) return true;
          const name = (emp.userId?.name || emp.name || '').toString().toLowerCase();
          return name.includes(idStr.toLowerCase());
        });
      }

      setModalRecords(filtered);
      if (!filtered.length) setModalNote('No records found matching this slice (client-side).');
    } catch (err) {
      console.error('Pie drilldown error:', err);
      setModalNote('Could not fetch employee records. Backend may not support listing employees.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleMonthClick = async (payload) => {
    const month = payload && payload.monthNum;
    const year = payload && payload.year;
    openModal(`Leaves in ${payload.month || month} ${year || ''}`);
    setModalLoading(true);
    setModalRecords([]);
    setModalNote('');
    try {
      // try server-side first
      const res = await axios.get(`http://localhost:5000/api/leave?month=${month}&year=${year || ''}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      let leaves = [];
      if (res.data) {
        if (Array.isArray(res.data)) leaves = res.data;
        else if (Array.isArray(res.data.leaves)) leaves = res.data.leaves;
      }

      if (leaves.length > 0) {
        setModalRecords(leaves);
        setModalLoading(false);
        return;
      }

      // fallback: fetch all leaves and filter client-side
      const all = await axios.get('http://localhost:5000/api/leave', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const allLeaves = Array.isArray(all.data) ? all.data : (Array.isArray(all.data.leaves) ? all.data.leaves : []);
      const filtered = allLeaves.filter(l => {
        const sd = new Date(l.startDate);
        const ly = sd.getFullYear();
        const lm = sd.getMonth() + 1;
        if (year) {
          return ly === Number(year) && lm === Number(month);
        }
        return lm === Number(month);
      });
      setModalRecords(filtered);
      if (!filtered.length) setModalNote('No leaves found for selected month (client-side).');
    } catch (err) {
      console.error('Month drilldown error:', err);
      // fallback attempt
      try {
        const all = await axios.get('http://localhost:5000/api/leave', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const allLeaves = Array.isArray(all.data) ? all.data : (Array.isArray(all.data.leaves) ? all.data.leaves : []);
        const filtered = allLeaves.filter(l => {
          const sd = new Date(l.startDate);
          const ly = sd.getFullYear();
          const lm = sd.getMonth() + 1;
          if (year) return ly === Number(year) && lm === Number(month);
          return lm === Number(month);
        });
        setModalRecords(filtered);
        if (!filtered.length) setModalNote('No leaves found for selected month (client-side).');
      } catch (err2) {
        console.error('Month fallback failed:', err2);
        setModalNote('Could not fetch leaves. Backend may not support filtering by month.');
      }
    } finally {
      setModalLoading(false);
    }
  };


  const ageGroups = (summary && summary.ageGroups) ? summary.ageGroups : [];
  const genderSummary = (summary && summary.genderSummary) ? summary.genderSummary : { male: 0, female: 0 };
  const employeesByDepartment = (summary && summary.employeesByDepartment) ? summary.employeesByDepartment : [];
  const leaveSummary = (summary && summary.leaveSummary) ? summary.leaveSummary : { applied:0, approved:0, rejected:0, pending:0, sickLeaves:0, casualLeaves:0, annualLeaves:0 };

  
  if (loadingSummary) {
    return (
      <div className="p-6">
        <ShimmerSkeleton />
      </div>
    );
  }
  if (!summary) {
    return (
      <div className="p-6">
        <p className='text-sm text-red-600'>Failed to load dashboard summary</p>
      </div>
    );
  }

  return (
    <div className='bg-gradient-to-b from-blue-900 from-50 to-gray-800 to-50%'>
      <div className='bg-black justify-between flex p-1 px-6'>
        <p className='my_font_family font-bold text-white'>Dashboard Overview</p>
        <div id='bt_section' className='relative'>
          <button className="p-1 bg-black text-orange-500 border-2 rounded-full" onClick={handleOpenNotifications}> <FaBell/> </button>
          <div className='absolute flex -top-1 -right-1 p-1 items-center justify-center text-white font-bold bg-red-600 h-5 rounded-full'>
            <p className="text-xs">{leaveSummary.pending}</p>
          </div>
          <div id="bt_text_main" className="absolute my_font_family text-xs font-bold px-1 border-2 border-black bg-white z-50">
            <p>Notifications</p>
          </div>
        </div>
      </div>

      <ControlsBar onExportMonthlyCSV={handleExportMonthlyCSV} onExportDeptCSV={handleExportDeptCSV} onOpenCalendar={handleOpenCalendar} />

      <div className='p-6 space-y-6'>        
        <div className='grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-3 gap-4'>
          {/* Main 3 information | className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'*/}
          <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
              <div className="flex items-center space-x-2">
                <FaUserTie className="text-lg text-white/80" />
                <p className="text-[10px] uppercase tracking-[0.25em] text-white">Employee overview</p>
              </div>
              <FaListAlt className="text-lg text-white/80" />
            </div>
            <div className="p-3 space-y-3 bg-gradient-to-r from-slate-700 to-slate-500">
              <SummaryCard icon={<FaUsers/>} text="Employees" number={summary.totalEmployees} color="bg-blue-900" />
              <SummaryCard icon={<FaBuilding/>} text="Departments" number={summary.totalDepartments} color="bg-pink-900" />
              <SummaryCard icon={<FaUsers/>} text="New employees this month" number={summary.newEmployeesThisMonth} color="bg-red-800" />
            </div>
          </div>
          {/* Salary distribution */}
          <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
              <div className="flex items-center space-x-2">
                <FaMoneyCheckAlt className="text-lg text-white/80" />
                <p className="text-[10px] uppercase tracking-[0.25em] text-white">Salary overview</p>
              </div>
              <FaListAlt className="text-lg text-white/80" />
            </div>
            <div className="p-3 space-y-3 bg-gradient-to-r from-slate-700 to-slate-500">
              <SummaryCard icon={<FaMoneyBillWave/>} text="Monthly Salary" number={summary.totalSalary} color="bg-gray-600" />
              <SummaryCard icon={<FaMoneyBillWave/>} text="Highest Salary" number={summary.highestSalary} color="bg-yellow-600" />
              <SummaryCard icon={<FaMoneyBillWave/>} text="Average Salary" number={summary.averageSalary} color="bg-blue-600" />
            </div>
          </div>




          {/* Notification distribution */}
          <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
              <div className="flex items-center space-x-2">
                <FaBell className="text-lg text-white/80" />
                <p className="text-[10px] uppercase tracking-[0.25em] text-white">Notification overview</p>
              </div>
              <NavLink to="/admin-dashboard/notifications"><FaList className="text-lg text-white/80"/></NavLink>
            </div>
            <div className="flex items-center px-4 py-1 space-x-3">
              <FaArrowAltCircleDown/>
              <p className='text-[12px]'> New notifications </p>
            </div>
            <div className="px-3 py-2 space-y-2 bg-gradient-to-r from-slate-700 to-slate-500">
              <div className='flex items-center bg-white rounded-r px-2 py-1 space-x-2'>
                <div className='flex items-center justify-around bg-green-600 h-8 w-8 border-2 border-black rounded-full'>
                  <FaRegMoneyBillAlt className=''/>
                </div>
                <div className='text-[10px]'>
                  <p className='font-bold'>Salary</p>
                  <p>Your monthly salary have paid.</p>
                </div>
              </div>
              <div className='flex items-center bg-white rounded-r px-2 py-1 space-x-2'>
                <div className='flex items-center justify-around bg-green-600 h-8 w-8 border-2 border-black rounded-full'>
                  <FaCalendarCheck className=''/>
                </div>
                <div className='text-[10px]'>
                  <p className='font-bold'>Leave</p>
                  <p>Your requested leave have approved.</p>
                </div>
              </div>
              <div className='flex items-center bg-white rounded-r px-2 py-1 space-x-2'>
                <div className='flex items-center justify-around bg-green-600 h-8 w-8 border-2 border-black rounded-full'>
                  <FaRegMoneyBillAlt className=''/>
                </div>
                <div className='text-[10px]'>
                  <p className='font-bold'>Salary</p>
                  <p>Your monthly salary have paid.</p>
                </div>
              </div>
              <div className='flex items-center bg-white rounded-r px-2 py-1 space-x-2'>
                <div className='flex items-center justify-around bg-green-600 h-8 w-8 border-2 border-black rounded-full'>
                  <FaRegMoneyBillAlt className=''/>
                </div>
                <div className='text-[10px]'>
                  <p className='font-bold'>Salary</p>
                  <p>Your monthly salary have paid.</p>
                </div>
              </div>
              <div className='flex items-center bg-white rounded-r px-2 py-1 space-x-2'>
                <div className='flex items-center justify-around bg-red-600 h-8 w-8 border-2 border-black rounded-full'>
                  <FaRegCalendarTimes className=''/>
                </div>
                <div className='text-[10px]'>
                  <p className='font-bold'>Leave</p>
                  <p>Your requested leave have rejected.</p>
                </div>
              </div>


            </div>
          </div>



          {/* Calendar card */}
          <MiniCalendarCard
            open={openCalendar} close={() => setOpenCalendar(false)}
            todayValue={summary.onLeaveToday}
            pendingValue={leaveSummary.pending}
          />
          {/* Leaves information */}
          <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
              <div className="flex items-center space-x-2">
                <FaCalendarCheck className="text-lg text-white/80" />
                <p className="text-[10px] uppercase tracking-[0.25em] text-white">Leaves overview</p>
              </div>
              <FaListAlt className="text-lg text-white/80" />
            </div>
            <div className='grid grid-cols-2 p-3 bg-gradient-to-r from-slate-700 to-slate-500'>
              <div className='grid grid-cols-1 space-y-3'>
                <SummaryCardsm icon={<FaFileAlt/>} text="Leaves applied" number={summary.totalLeaves} color="bg-gray-600" percentChange={leavesMonthPercent !== null ? Number(leavesMonthPercent) : undefined} />
                <SummaryCardsm icon={<FaUserTie/>} text="Applied by" number={leaveSummary.applied} color="bg-blue-600" />
                <SummaryCardsm icon={<FaCalendarAlt/>} text="Leaves today" number={summary.onLeaveToday} color="bg-orange-600" />
              </div>
              <div className="grid grid-cols-1 space-y-3">
                  <SummaryCardsm icon={<FaCheckCircle/>} text="Approved" number={leaveSummary.approved} color="bg-green-600" />
                  <SummaryCardsm icon={<FaHourglassHalf/>} text="Pending" number={leaveSummary.pending} color="bg-yellow-600" />
                  <SummaryCardsm icon={<FaTimesCircle/>} text="Rejected" number={leaveSummary.rejected} color="bg-red-600" />
              </div>
            </div>
          </div>
          {/* Leaves trend by month */}
          <div className="bg-white/90 border border-white rounded shadow-sm overflow-hidden col-span-2">
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-700 text-white">
              <p className="text-[10px] uppercase tracking-[0.25em] text-white">Leaves trend by month</p>
              <FaCalendarTimes className="text-lg text-white/80" />
            </div>
            <div className="p-3">
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip formatter={(v) => nf.format(v)} />
                    <Area type="monotone" dataKey="count" stroke="#90f448" fill="#000000" onClick={(d) => d && handleMonthClick(d.payload)} />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="text-xs text-white mt-2">Click a month in chart to view information (best effort).</div>
              </div>
            </div>
          </div>
          {/* Age distribution */}
          <div className="bg-gradient-to-b from-blue-500 from-50 to-blue-100 to-50% border-2 border-white p-4 rounded shadow-sm">
            <h4 className="font-bold text-m my_font_family mb-2 pl-2 text-white bg-black">Age distribution</h4>
            <div style={{ width: '100%', height: 220 }} className="flex">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ageGroups}
                    cx="50%" cy="50%" outerRadius={70} label
                    dataKey="count" nameKey="_id" onClick={(e) => handlePieClick(e.payload, 'Age group')}
                  >
                    {ageGroups?.map((entry, index) => (
                      <Cell key={index} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => nf.format(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-1/8 pl-2">
                <ReLegend layout="vertical" payload={ageGroups.map((g, i) => ({ value: `${g._id} (${g.count})`, color: colors[i % colors.length], type: 'square' }))} />
              </div>
            </div>
          </div>
          {/* Gender distribution */}
          <div className="bg-gradient-to-b from-yellow-500 from-50 to-yellow-100 to-50% border-2 border-white p-4 rounded shadow-sm">
            <h4 className="font-bold text-m my_font_family mb-2 pl-2 text-white bg-black">Gender distribution</h4>
            <div style={{ width: '100%', height: 220 }} className="flex">
              <ResponsiveContainer width="70%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Male", value: genderSummary.male },
                      { name: "Female", value: genderSummary.female },
                    ]}
                    cx="50%" cy="50%" outerRadius={70} label
                    dataKey="value"
                    nameKey="name"
                    onClick={(e) => handlePieClick(e.payload, 'Gender')}
                  >
                    <Cell fill="#666666" />
                    <Cell fill="#999999" />
                  </Pie>
                  <Tooltip formatter={(v) => nf.format(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-1/3 pl-2">
                <ReLegend layout="vertical" payload={[
                  { value: `Male (${genderSummary.male})`, color: '#666666', type: 'square' },
                  { value: `Female (${genderSummary.female})`, color: '#999999', type: 'square' },
                ]} />
              </div>
            </div>
          </div>
          {/* Employees per department */}
          <div className="bg-gradient-to-b from-green-500 from-50 to-green-100 to-50% border-2 border-white p-4 rounded shadow-sm">
            <h4 className="font-bold text-m my_font_family mb-2 pl-2 text-white bg-black">Employees per department</h4>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employeesByDepartment}>
                  <CartesianGrid strokeDasharray="3 3"/>
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip formatter={(v) => nf.format(v)} />
                  <ReLegend />
                  <Bar dataKey="count" fill="#4B5563" onClick={(d) => handleDeptBarClick(d.payload)} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-4 rounded shadow-sm lg:col-span-2">
            <h4 className="font-bold text-sm my_font_family mb-2">Analytics</h4>
            <p className="text-sm text-gray-600">Quick actions, drilldowns and exports available via toolbar.</p>
          </div>
        </div>
      </div>

      <DrilldownModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        records={modalRecords}
        loading={modalLoading}
        fetchMoreNote={modalNote}
      />
    </div>
  );
};

export default AdminSummary;