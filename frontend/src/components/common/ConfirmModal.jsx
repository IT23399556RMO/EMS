import React from "react";

const ConfirmModal = ({ show, message, onConfirm, onCancel }) => {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onCancel} // click outside to cancel
    >
      <div
        className="bg-gradient-to-b from-blue-900 from-50 to-gray-800 to-50% p-6 border-2 border-gray-800 rounded-xl shadow-xl w-auto text-2xl"
        onClick={(e) => e.stopPropagation()} // prevent backdrop click from closing when clicking inside
      >
        <p className="font-semibold text-gray-300 text-center mb-4">
          {message}
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onConfirm}
            className="px-6 rounded-lg border-2 bg-red-600 hover:bg-red-500 text-white hover:text-black"
          >
            Yes
          </button>
          <button
            onClick={onCancel}
            className="px-6 rounded-lg border-2 hover:bg-blue-500 text-white hover:text-black"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
