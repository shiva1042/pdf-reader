import { useRef, useState } from 'react';

export default function FileUpload({ onFileSelect, loading }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  const processFile = (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setError('Please select a valid PDF file.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onerror = () => setError('Failed to read file. Please try again.');
    reader.onload = () => {
      onFileSelect({ data: new Uint8Array(reader.result) });
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFile = (e) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
        className={`w-full max-w-md border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
          loading ? 'opacity-60 cursor-wait' : 'cursor-pointer'
        } ${
          dragOver
            ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
        }`}
        role="button"
        aria-label="Upload PDF file"
      >
        {loading ? (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">Loading PDF...</p>
          </div>
        ) : (
          <>
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
              Open a PDF
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
              Drag & drop a PDF file here, or click to browse
            </p>
            <span className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">
              Choose File
            </span>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFile}
          disabled={loading}
          className="hidden"
          aria-label="Select PDF file"
        />
      </div>
      {error && (
        <div className="mt-4 px-4 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 text-sm rounded-lg max-w-md" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
