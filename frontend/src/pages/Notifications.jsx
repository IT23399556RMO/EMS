import React from 'react'

const Notifications = () => {

  return (
    <div>
      {/* Headbar section */}
      <div className="flex relative justify-between items-center bg-gray-800 h-14 -mt-14 px-6 my_font_family">
          <h3 className="text-white">Notifications</h3>
      </div>

      <div className='flex relative items-center space-x-3 p-3 m-3 bg-white'>
          <h3 className="my_font_family">Notifications</h3>
      </div>

    </div>
  );
};

export default Notifications;