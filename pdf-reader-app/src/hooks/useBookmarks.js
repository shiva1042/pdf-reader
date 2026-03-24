import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'pdf-reader-bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleBookmark = useCallback((pageNumber) => {
    setBookmarks((prev) =>
      prev.includes(pageNumber)
        ? prev.filter((p) => p !== pageNumber)
        : [...prev, pageNumber].sort((a, b) => a - b)
    );
  }, []);

  const isBookmarked = useCallback((pageNumber) => bookmarks.includes(pageNumber), [bookmarks]);

  return { bookmarks, toggleBookmark, isBookmarked };
}
