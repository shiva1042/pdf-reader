import { useState, useRef, useEffect, useCallback } from 'react';
import { getPageText } from '../utils/pdfParser';
import { SEARCH_SNIPPET_CONTEXT } from '../utils/constants';

export default function SearchPanel({ pdfDoc, totalPages, onGoToPage, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);
  const abortRef = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
    return () => { abortRef.current = true; };
  }, []);

  // Non-blocking search: yields to event loop between pages
  const handleSearch = useCallback(async () => {
    const q = query.trim();
    if (!q || !pdfDoc) return;

    abortRef.current = false;
    setSearching(true);
    setResults([]);
    setProgress(0);

    const found = [];
    const lowerQ = q.toLowerCase();

    for (let i = 1; i <= totalPages; i++) {
      if (abortRef.current) break;

      try {
        const text = await getPageText(pdfDoc, i);
        const lowerText = text.toLowerCase();

        if (lowerText.includes(lowerQ)) {
          const idx = lowerText.indexOf(lowerQ);
          const start = Math.max(0, idx - SEARCH_SNIPPET_CONTEXT);
          const end = Math.min(text.length, idx + q.length + SEARCH_SNIPPET_CONTEXT);
          const snippet = (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '');
          found.push({ page: i, snippet, id: `${i}-${idx}` });
          setResults([...found]);
        }
      } catch {
        // Skip pages that fail text extraction
      }

      setProgress(Math.round((i / totalPages) * 100));

      // Yield to event loop every 5 pages to keep UI responsive
      if (i % 5 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    setSearching(false);
    setProgress(100);
  }, [query, pdfDoc, totalPages]);

  const handleCancel = () => {
    abortRef.current = true;
    setSearching(false);
  };

  return (
    <div className="absolute top-12 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-lg p-3" role="search">
      <div className="flex items-center gap-2 max-w-xl mx-auto">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search in PDF..."
          aria-label="Search text"
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {searching ? (
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600"
          >
            Cancel
          </button>
        ) : (
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            Search
          </button>
        )}
        <button onClick={onClose} className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" aria-label="Close search">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      {searching && (
        <div className="max-w-xl mx-auto mt-2">
          <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Searching... {progress}%
          </p>
        </div>
      )}

      {/* Result count */}
      {results.length > 0 && (
        <p className="max-w-xl mx-auto text-xs text-gray-500 dark:text-gray-400 mt-2 mb-1" aria-live="polite">
          Found {results.length} result{results.length !== 1 ? 's' : ''}
        </p>
      )}

      {results.length > 0 && (
        <div className="max-w-xl mx-auto max-h-60 overflow-y-auto" role="listbox" aria-label="Search results">
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => { onGoToPage(r.page); onClose(); }}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm"
              role="option"
            >
              <span className="font-medium text-blue-500">Page {r.page}:</span>{' '}
              <span className="text-gray-600 dark:text-gray-300">{r.snippet}</span>
            </button>
          ))}
        </div>
      )}
      {!searching && results.length === 0 && query && progress === 100 && (
        <p className="text-center text-sm text-gray-400 mt-2" aria-live="polite">No results found.</p>
      )}
    </div>
  );
}
