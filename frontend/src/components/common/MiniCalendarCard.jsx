import React, { useEffect, useState, useMemo } from 'react'
import axios from 'axios'
import { NavLink } from 'react-router-dom';

import { FaCheckCircle, FaFileAlt, FaMoneyBillWave, FaBuilding, FaDownload,
  FaHourglassHalf, FaTimesCircle, FaUsers, FaCalendarAlt, FaBell, FaUserTie, 
  FaUserAstronaut, FaUserAltSlash, FaCalendarCheck, FaMoneyBillWaveAlt,FaMoneyCheckAlt,
  FaCalendarTimes, FaCalendarPlus, FaRegBellSlash, FaRegBell, FaRegMoneyBillAlt, FaList,
  FaCommentDots, FaListUl, FaListAlt, FaRegCalendarMinus, FaRegCalendarTimes, FaArrowAltCircleDown} from 'react-icons/fa'

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend as ReLegend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';



const MiniCalendarCard = ({ todayValue = 0, pendingValue = 0, open, close }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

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