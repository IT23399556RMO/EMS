import React from 'react';

export default function SkeletonGrid({ columns = 3, rows = 2 }) {
    const cols = Array.from({ length: columns });
    const rowsArr = Array.from({ length: rows });

    // mapping to keep Tailwind JIT/purge aware of the classes
    const smGridMap = {
      1: 'sm:grid-cols-1',
      2: 'sm:grid-cols-2',
      3: 'sm:grid-cols-3',
      4: 'sm:grid-cols-4',
    };
    const smGridClass = smGridMap[columns] || 'sm:grid-cols-3';

    return (
        <div className="space-y-4">
            {rowsArr.map((_, r) => (
                <div key={r} className={`grid grid-cols-1 ${smGridClass} gap-4`}>
                    {cols.map((_, c) => ( <div key={c} className="animate-pulse bg-white rounded shadow-sm p-4 h-28" /> ))}
                 </div> ))}
        </div>
    );
}