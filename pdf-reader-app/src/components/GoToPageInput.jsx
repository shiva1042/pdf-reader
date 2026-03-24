import { useState, useRef, useEffect } from 'react';

export default function GoToPageInput({ currentPage, totalPages, onGoToPage, onClose }) {
  const [value, setValue] = useState(String(currentPage));
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.select();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const page = parseInt(value, 10);
    if (page >= 1 && page <= totalPages) {
      onGoToPage(page);
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="number"
        min={1}
        max={totalPages}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onClose}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="w-14 text-center text-sm font-medium border border-blue-400 rounded px-1 py-0.5 bg-white dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label="Go to page number"
      />
      <span className="text-sm font-medium dark:text-gray-200">/ {totalPages}</span>
    </form>
  );
}
