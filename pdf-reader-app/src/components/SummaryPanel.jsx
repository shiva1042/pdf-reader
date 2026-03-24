import { useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

function generateMockSummary(text) {
  if (!text || text.trim().length < 20) {
    return 'Not enough text content to generate a summary.';
  }
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  if (sentences.length <= 2) return text;
  const first = sentences[0].trim();
  const last = sentences[sentences.length - 1].trim();
  return `${first}. ${last}.`;
}

export default function SummaryPanel({ text, pageNumber, onClose }) {
  const [summary] = useState(() => generateMockSummary(text));
  const trapRef = useFocusTrap(true);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        ref={trapRef}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="AI Summary"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="font-semibold dark:text-white">AI Summary</h3>
            <p className="text-xs text-gray-400 mt-0.5">Page {pageNumber}</p>
          </div>
          <button onClick={onClose} className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" aria-label="Close summary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                <svg className="w-3 h-3 text-purple-600 dark:text-purple-300" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Summary</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed pl-7">
              {summary}
            </p>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 text-xs text-amber-700 dark:text-amber-300">
            This is a placeholder summary. Connect an AI API (e.g., Claude) for real summarization.
          </div>
        </div>
      </div>
    </div>
  );
}
