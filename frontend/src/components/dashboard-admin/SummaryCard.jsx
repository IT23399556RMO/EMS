import React from 'react'

const nf = new Intl.NumberFormat();

const SummaryCard = ({ icon, text, number, color, percentChange }) => {
  const display =
    number === null || number === undefined ? '-' : (typeof number === 'number' ? nf.format(number) : number);

  return (
    <div className="border rounded-lg bg-white px-4 py-3 m-1 flex items-center justify-between transition transform hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center space-x-3 min-w-0">
        <div className={`text-2xl flex justify-center items-center ${color} text-white p-3 rounded-md`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-600 truncate">{text}</p>
          <p className="text-2xl font-semibold my_font_family text-gray-900">{display}</p>
        </div>
      </div>

      {/* percent change badge (optional) */}
      {typeof percentChange === 'number' && (
        <div className="ml-4 flex items-center">
          {percentChange === 0 ? (
            <span className="text-sm text-gray-500">—</span>
          ) : (
            <span
              className={`text-sm font-semibold px-2 py-1 rounded-full ${
                percentChange > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
              title={`${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%`}
            >
              {percentChange > 0 ? '▲' : '▼'} {Math.abs(percentChange).toFixed(1)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default SummaryCard;