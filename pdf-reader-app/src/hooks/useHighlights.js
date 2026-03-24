import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'pdf-reader-highlights';

export function useHighlights() {
  const [highlights, setHighlights] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(highlights));
  }, [highlights]);

  const addHighlight = useCallback((pageNumber, highlight) => {
    setHighlights((prev) => {
      const pageHighlights = prev[pageNumber] || [];
      return {
        ...prev,
        [pageNumber]: [...pageHighlights, { ...highlight, id: crypto.randomUUID() }],
      };
    });
  }, []);

  const removeHighlight = useCallback((pageNumber, highlightId) => {
    setHighlights((prev) => {
      const pageHighlights = (prev[pageNumber] || []).filter(
        (h) => h.id !== highlightId
      );
      return { ...prev, [pageNumber]: pageHighlights };
    });
  }, []);

  const getHighlightsForPage = useCallback((pageNumber) => {
    return highlights[pageNumber] || [];
  }, [highlights]);

  const clearAllHighlights = useCallback(() => {
    setHighlights({});
  }, []);

  return { highlights, addHighlight, removeHighlight, getHighlightsForPage, clearAllHighlights };
}
