import React from "react";

const ShimmerSkeleton = () => {
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {
                [1, 2, 3].map((i) => (
                    <div key={i} className="h-24 rounded-lg bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
                ))
            }
        </div>
    ); 
};
                          
export default ShimmerSkeleton; 