import { memo, useState } from 'react';
import GoToPageInput from './GoToPageInput';
import { HIGHLIGHT_COLORS } from '../utils/constants';

const BTN = "min-w-[44px] min-h-[44px] p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center justify-center";
const BTN_DISABLED = "min-w-[44px] min-h-[44px] p-2 rounded-lg disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center justify-center";

const Toolbar = memo(function Toolbar({
  currentPage,
  totalPages,
  onPrev,
  onNext,
  onGoToPage,
  onZoomIn,
  onZoomOut,
  fitToWidth,
  onToggleFitToWidth,
  darkMode,
  onToggleDarkMode,
  isBookmarked,
  onToggleBookmark,
  onToggleSearch,
  onToggleFlashcards,
  onToggleTTS,
  onToggleSummary,
  onToggleBookmarkPanel,
  highlightColor,
  onChangeHighlightColor,
  zoom,
}) {
  const [showGoTo, setShowGoTo] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);

  return (
    <div className="flex items-center justify-between px-2 py-1 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 select-none relative" role="toolbar" aria-label="PDF reader controls">
      {/* Left: Navigation */}
      <div className="flex items-center gap-0.5">
        <button
          onClick={onPrev}
          disabled={currentPage <= 1}
          className={BTN_DISABLED}
          aria-label="Previous page"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Clickable page indicator / go-to-page input */}
        {showGoTo ? (
          <GoToPageInput
            currentPage={currentPage}
            totalPages={totalPages}
            onGoToPage={onGoToPage}
            onClose={() => setShowGoTo(false)}
          />
        ) : (
          <button
            onClick={() => setShowGoTo(true)}
            className="text-sm font-medium min-w-[80px] text-center dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded px-2 py-1 transition-colors"
            aria-live="polite"
            aria-label={`Page ${currentPage} of ${totalPages}, click to go to page`}
          >
            {currentPage} / {totalPages}
          </button>
        )}

        <button
          onClick={onNext}
          disabled={currentPage >= totalPages}
          className={BTN_DISABLED}
          aria-label="Next page"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Center: Zoom + Fit (visible on md+) */}
      <div className="hidden sm:flex items-center gap-0.5">
        <button onClick={onZoomOut} className={BTN} aria-label="Zoom out (-)">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <span className="text-xs font-medium min-w-[40px] text-center dark:text-gray-300">
          {Math.round(zoom * 100)}%
        </span>
        <button onClick={onZoomIn} className={BTN} aria-label="Zoom in (+)">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <button
          onClick={onToggleFitToWidth}
          className={`${BTN} ${fitToWidth ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300' : ''}`}
          aria-label="Fit to width (F)"
          aria-pressed={fitToWidth}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
      </div>

      {/* Right: Primary actions + overflow */}
      <div className="flex items-center gap-0.5">
        {/* Always visible: search, bookmark, dark mode */}
        <button onClick={onToggleSearch} className={BTN} aria-label="Search (S)">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        <button
          onClick={onToggleBookmark}
          className={`${BTN} ${isBookmarked ? 'text-yellow-500' : ''}`}
          aria-label={isBookmarked ? 'Remove bookmark (B)' : 'Add bookmark (B)'}
          aria-pressed={isBookmarked}
        >
          <svg className="w-5 h-5" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>

        {/* Highlight color picker */}
        <div className="relative">
          <button
            onClick={() => setShowColorPicker((s) => !s)}
            className={BTN}
            aria-label="Highlight color"
          >
            <div className={`w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-500 ${HIGHLIGHT_COLORS.find(c => c.value === highlightColor)?.class.split(' ')[0] || 'bg-yellow-300/40'}`} />
          </button>
          {showColorPicker && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 flex gap-1.5 z-50">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => { onChangeHighlightColor(c.value); setShowColorPicker(false); }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${c.class.split(' ')[0]} ${highlightColor === c.value ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent hover:scale-110'}`}
                  aria-label={`${c.name} highlight`}
                  title={c.name}
                />
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onToggleDarkMode}
          className={`${BTN} hidden sm:flex`}
          aria-label={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Overflow menu for extra features */}
        <div className="relative">
          <button
            onClick={() => setShowMore((s) => !s)}
            className={BTN}
            aria-label="More options"
            aria-expanded={showMore}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" />
            </svg>
          </button>
          {showMore && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMore(false)} />
              <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl py-1 z-50 min-w-[180px]">
                {/* Zoom controls (mobile only) */}
                <div className="sm:hidden border-b border-gray-100 dark:border-gray-700 pb-1 mb-1 px-2">
                  <div className="flex items-center justify-between py-1">
                    <button onClick={() => { onZoomOut(); }} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" aria-label="Zoom out">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                    </button>
                    <span className="text-xs dark:text-gray-300">{Math.round(zoom * 100)}%</span>
                    <button onClick={() => { onZoomIn(); }} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" aria-label="Zoom in">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </button>
                    <button
                      onClick={() => { onToggleFitToWidth(); }}
                      className={`p-1.5 rounded ${fitToWidth ? 'bg-blue-100 dark:bg-blue-900 text-blue-600' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                      aria-label="Fit to width"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                    </button>
                  </div>
                </div>

                <MenuItem icon="bookmark-list" label="Bookmarks" shortcut="L" onClick={() => { setShowMore(false); onToggleBookmarkPanel(); }} />
                <MenuItem icon="cards" label="Flashcards" onClick={() => { setShowMore(false); onToggleFlashcards(); }} />
                <MenuItem icon="speaker" label="Read Aloud" onClick={() => { setShowMore(false); onToggleTTS(); }} />
                <MenuItem icon="summary" label="AI Summary" onClick={() => { setShowMore(false); onToggleSummary(); }} />

                {/* Dark mode toggle (mobile) */}
                <div className="sm:hidden border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                  <MenuItem
                    icon={darkMode ? 'sun' : 'moon'}
                    label={darkMode ? 'Light Mode' : 'Dark Mode'}
                    onClick={() => { setShowMore(false); onToggleDarkMode(); }}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

function MenuItem({ icon, label, shortcut, onClick }) {
  const icons = {
    'bookmark-list': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />,
    'cards': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />,
    'speaker': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />,
    'summary': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />,
    'sun': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />,
    'moon': <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />,
  };

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
    >
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {icons[icon]}
      </svg>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <kbd className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">{shortcut}</kbd>}
    </button>
  );
}

export default Toolbar;
