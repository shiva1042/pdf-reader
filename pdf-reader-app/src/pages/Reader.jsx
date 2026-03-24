import { useState, useCallback, useRef, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import { motion, AnimatePresence } from 'framer-motion';
import { loadPdf, getPageText } from '../utils/pdfParser';
import {
  MIN_ZOOM, MAX_ZOOM, ZOOM_STEP, ZOOM_DEBOUNCE_MS,
  LEFT_TAP_ZONE, RIGHT_TAP_ZONE, SWIPE_DELTA,
  SCROLL_AMOUNT, DOUBLE_TAP_ZOOM, LAST_PAGE_KEY,
} from '../utils/constants';
import PageViewer from '../components/PageViewer';
import Toolbar from '../components/Toolbar';
import SearchPanel from '../components/SearchPanel';
import FlashCard from '../components/FlashCard';
import FileUpload from '../components/FileUpload';
import Toast from '../components/Toast';
import TTSPlayer from '../components/TTSPlayer';
import SummaryPanel from '../components/SummaryPanel';
import BookmarkPanel from '../components/BookmarkPanel';
import { useDarkMode } from '../hooks/useDarkMode';
import { useHighlights } from '../hooks/useHighlights';
import { useBookmarks } from '../hooks/useBookmarks';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import { usePinchZoom } from '../hooks/usePinchZoom';
import { useDoubleTapZoom } from '../hooks/useDoubleTapZoom';

// Page-flip animation variants
const pageVariants = {
  enter: (dir) => ({
    rotateY: dir > 0 ? 90 : -90,
    opacity: 0,
    transformOrigin: dir > 0 ? 'left center' : 'right center',
  }),
  center: {
    rotateY: 0,
    opacity: 1,
    transformOrigin: 'center center',
  },
  exit: (dir) => ({
    rotateY: dir > 0 ? -90 : 90,
    opacity: 0,
    transformOrigin: dir > 0 ? 'right center' : 'left center',
  }),
};

export default function Reader() {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1);
  const [fitToWidth, setFitToWidth] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [showTTS, setShowTTS] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [flashcardParagraphs, setFlashcardParagraphs] = useState([]);
  const [direction, setDirection] = useState(0);
  const [pageText, setPageText] = useState('');
  const [highlightColor, setHighlightColor] = useState('yellow');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });

  const containerRef = useRef(null);
  const zoomTimeoutRef = useRef(null);
  const pdfDocRef = useRef(null);

  const [darkMode, setDarkMode] = useDarkMode();
  const { addHighlight, removeHighlight, getHighlightsForPage } = useHighlights();
  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();

  const showToast = useCallback((message, type = 'error') => {
    setToast({ visible: true, message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast((t) => ({ ...t, visible: false }));
  }, []);

  // Persist last read page
  useEffect(() => {
    if (pdfDoc && currentPage > 0) {
      localStorage.setItem(LAST_PAGE_KEY, String(currentPage));
    }
  }, [pdfDoc, currentPage]);

  // Extract text for current page (TTS & Summary)
  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;
    getPageText(pdfDoc, currentPage).then((text) => {
      if (!cancelled) setPageText(text);
    });
    return () => { cancelled = true; };
  }, [pdfDoc, currentPage]);

  const handleFileSelect = useCallback(async (source) => {
    setLoading(true);
    try {
      if (pdfDocRef.current) {
        pdfDocRef.current.destroy();
        pdfDocRef.current = null;
      }

      const pdf = await loadPdf(source);
      pdfDocRef.current = pdf;
      setPdfDoc(pdf);
      setTotalPages(pdf.numPages);

      // Restore last read page
      const savedPage = parseInt(localStorage.getItem(LAST_PAGE_KEY), 10);
      if (savedPage >= 1 && savedPage <= pdf.numPages) {
        setCurrentPage(savedPage);
      } else {
        setCurrentPage(1);
      }
      setScale(1);
    } catch (err) {
      showToast(err?.message || 'Failed to load PDF. The file may be corrupted.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      pdfDocRef.current?.destroy();
      if (zoomTimeoutRef.current) clearTimeout(zoomTimeoutRef.current);
    };
  }, []);

  // Stable refs for navigation callbacks
  const currentPageRef = useRef(currentPage);
  const totalPagesRef = useRef(totalPages);
  currentPageRef.current = currentPage;
  totalPagesRef.current = totalPages;

  const nextPage = useCallback(() => {
    if (currentPageRef.current < totalPagesRef.current) {
      setDirection(1);
      setCurrentPage((p) => p + 1);
    }
  }, []);

  const prevPage = useCallback(() => {
    if (currentPageRef.current > 1) {
      setDirection(-1);
      setCurrentPage((p) => p - 1);
    }
  }, []);

  const goToPage = useCallback((page) => {
    const p = Math.max(1, Math.min(page, totalPagesRef.current));
    setDirection(p > currentPageRef.current ? 1 : -1);
    setCurrentPage(p);
  }, []);

  const handleZoom = useCallback((delta) => {
    if (zoomTimeoutRef.current) clearTimeout(zoomTimeoutRef.current);
    zoomTimeoutRef.current = setTimeout(() => {
      setScale((s) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, s + delta)));
    }, ZOOM_DEBOUNCE_MS);
  }, []);

  const setZoomDirect = useCallback((newScale) => {
    setScale(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newScale)));
  }, []);

  const toggleFit = useCallback(() => setFitToWidth((f) => !f), []);

  const scrollUp = useCallback(() => {
    containerRef.current?.scrollBy({ top: -SCROLL_AMOUNT, behavior: 'smooth' });
  }, []);
  const scrollDown = useCallback(() => {
    containerRef.current?.scrollBy({ top: SCROLL_AMOUNT, behavior: 'smooth' });
  }, []);

  // Close whatever modal is open
  const closeActiveModal = useCallback(() => {
    if (showFlashcards) setShowFlashcards(false);
    else if (showSummary) setShowSummary(false);
    else if (showBookmarks) setShowBookmarks(false);
    else if (showSearch) setShowSearch(false);
    else if (showTTS) setShowTTS(false);
  }, [showFlashcards, showSummary, showBookmarks, showSearch, showTTS]);

  const anyModalOpen = showSearch || showFlashcards || showSummary || showBookmarks;

  // Keyboard navigation
  useKeyboardNavigation({
    onNext: nextPage,
    onPrev: prevPage,
    onZoom: handleZoom,
    onToggleFit: toggleFit,
    onScrollUp: scrollUp,
    onScrollDown: scrollDown,
    onToggleBookmark: () => toggleBookmark(currentPage),
    onToggleSearch: () => setShowSearch((s) => !s),
    onToggleBookmarkPanel: () => setShowBookmarks((s) => !s),
    onEscape: closeActiveModal,
    disabled: anyModalOpen,
  });

  // Pinch-to-zoom on mobile
  const pinch = usePinchZoom(containerRef, setZoomDirect);
  useEffect(() => { pinch.setScale(scale); }, [scale, pinch]);

  // Double-tap to zoom toggle
  const doubleTapZoom = useDoubleTapZoom(
    useCallback(() => {
      setScale((s) => s >= DOUBLE_TAP_ZOOM ? 1 : DOUBLE_TAP_ZOOM);
    }, [])
  );

  // Swipe handlers
  const swipeHandlers = useSwipeable({
    onSwipedLeft: nextPage,
    onSwipedRight: prevPage,
    preventScrollOnSwipe: true,
    trackMouse: false,
    delta: SWIPE_DELTA,
  });

  const mergedRef = useCallback((node) => {
    containerRef.current = node;
    if (swipeHandlers.ref) {
      swipeHandlers.ref(node);
    }
  }, [swipeHandlers.ref]);

  // Tap zones — only fire for single tap (not double-tap)
  const tapTimerRef = useRef(null);
  const handleTapNavigation = useCallback((e) => {
    if (anyModalOpen) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const zone = (e.clientX - rect.left) / rect.width;
    if (zone < LEFT_TAP_ZONE) prevPage();
    else if (zone > RIGHT_TAP_ZONE) nextPage();
  }, [anyModalOpen, prevPage, nextPage]);

  const handleContainerClick = useCallback((e) => {
    handleTapNavigation(e);
  }, [handleTapNavigation]);

  const openFlashcards = useCallback(async () => {
    if (!pdfDoc) return;
    try {
      const text = await getPageText(pdfDoc, currentPage);
      const paragraphs = text.split(/\n\n+|(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
      setFlashcardParagraphs(paragraphs);
      setShowFlashcards(true);
    } catch {
      showToast('Could not extract text for flashcards.');
    }
  }, [pdfDoc, currentPage, showToast]);

  const handleRemoveHighlight = useCallback((highlightId) => {
    removeHighlight(currentPage, highlightId);
  }, [currentPage, removeHighlight]);

  // No PDF loaded
  if (!pdfDoc && !loading) {
    return (
      <div className="h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-lg font-semibold dark:text-white">PDF Reader</h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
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
        </div>
        <FileUpload onFileSelect={handleFileSelect} loading={loading} />
        <Toast {...toast} onDismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-900 overflow-hidden">
      <Toolbar
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={prevPage}
        onNext={nextPage}
        onGoToPage={goToPage}
        onZoomIn={() => handleZoom(ZOOM_STEP)}
        onZoomOut={() => handleZoom(-ZOOM_STEP)}
        fitToWidth={fitToWidth}
        onToggleFitToWidth={toggleFit}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        isBookmarked={isBookmarked(currentPage)}
        onToggleBookmark={() => toggleBookmark(currentPage)}
        onToggleSearch={() => setShowSearch((s) => !s)}
        onToggleFlashcards={openFlashcards}
        onToggleTTS={() => setShowTTS((s) => !s)}
        onToggleSummary={() => setShowSummary((s) => !s)}
        onToggleBookmarkPanel={() => setShowBookmarks((s) => !s)}
        highlightColor={highlightColor}
        onChangeHighlightColor={setHighlightColor}
        zoom={scale}
      />

      {showSearch && (
        <SearchPanel
          pdfDoc={pdfDoc}
          totalPages={totalPages}
          onGoToPage={goToPage}
          onClose={() => setShowSearch(false)}
        />
      )}

      {/* Page content with swipe, tap zones, pinch-to-zoom, double-tap */}
      <div
        {...swipeHandlers}
        ref={mergedRef}
        onClick={handleContainerClick}
        onTouchEnd={doubleTapZoom}
        className="flex-1 overflow-auto no-scrollbar flex items-start justify-center p-2 relative"
        style={{ perspective: '1200px' }}
      >
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" role="status">
              <span className="sr-only">Loading PDF...</span>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPage}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="w-full flex justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <PageViewer
                pdfDoc={pdfDoc}
                pageNumber={currentPage}
                scale={scale}
                fitToWidth={fitToWidth}
                highlights={getHighlightsForPage(currentPage)}
                onAddHighlight={(h) => addHighlight(currentPage, h)}
                onRemoveHighlight={handleRemoveHighlight}
                highlightColor={highlightColor}
              />
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Modals & overlays */}
      {showFlashcards && (
        <FlashCard
          paragraphs={flashcardParagraphs}
          onClose={() => setShowFlashcards(false)}
        />
      )}

      {showTTS && (
        <TTSPlayer
          text={pageText}
          onClose={() => setShowTTS(false)}
        />
      )}

      {showSummary && (
        <SummaryPanel
          text={pageText}
          pageNumber={currentPage}
          onClose={() => setShowSummary(false)}
        />
      )}

      {showBookmarks && (
        <BookmarkPanel
          bookmarks={bookmarks}
          currentPage={currentPage}
          onGoToPage={goToPage}
          onRemoveBookmark={toggleBookmark}
          onClose={() => setShowBookmarks(false)}
        />
      )}

      <Toast {...toast} onDismiss={dismissToast} />
    </div>
  );
}
