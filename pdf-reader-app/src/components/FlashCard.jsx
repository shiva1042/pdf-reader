import { useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import { motion, AnimatePresence } from 'framer-motion';
import { MIN_FLASHCARD_LENGTH } from '../utils/constants';
import { useFocusTrap } from '../hooks/useFocusTrap';

function mockSummarize(text) {
  if (!text || text.length < 20) return text;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 5);
  if (sentences.length <= 1) return text;
  return sentences[0].trim() + '. ' + sentences[Math.floor(sentences.length / 2)].trim() + '.';
}

export default function FlashCard({ paragraphs, onClose }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState(0);
  const trapRef = useFocusTrap(true);

  const cards = paragraphs.filter((p) => p.trim().length > MIN_FLASHCARD_LENGTH);

  const goNext = () => {
    if (index < cards.length - 1) {
      setDirection(1);
      setFlipped(false);
      setIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (index > 0) {
      setDirection(-1);
      setFlipped(false);
      setIndex((i) => i - 1);
    }
  };

  const handlers = useSwipeable({
    onSwipedLeft: goNext,
    onSwipedRight: goPrev,
    preventScrollOnSwipe: true,
    trackMouse: true,
  });

  if (cards.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
        <div ref={trapRef} className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md text-center" role="dialog" aria-label="No flashcards">
          <p className="text-gray-600 dark:text-gray-300 mb-4">No text content found for flashcards.</p>
          <button onClick={onClose} className="px-4 py-2 bg-blue-500 text-white rounded-lg" aria-label="Close flashcards">
            Close
          </button>
        </div>
      </div>
    );
  }

  const card = cards[index];
  const summary = mockSummarize(card);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex flex-col items-center justify-center p-4" {...handlers} role="dialog" aria-label="Flashcard mode">
      <div ref={trapRef} className="w-full max-w-lg flex flex-col items-center">
        {/* Header */}
        <div className="flex items-center justify-between w-full mb-4">
          <span className="text-white text-sm font-medium" aria-live="polite">
            Card {index + 1} / {cards.length}
          </span>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close flashcards"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Card */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            initial={{ x: direction * 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -direction * 300, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            <div
              onClick={() => setFlipped(!flipped)}
              className="cursor-pointer bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 min-h-[300px] flex flex-col justify-center"
              role="button"
              aria-label={flipped ? 'Showing summary, tap to show original' : 'Showing original text, tap to show summary'}
            >
              <div className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3 text-center">
                {flipped ? 'AI Summary (Mock)' : 'Original Text'} — tap to flip
              </div>
              <p className="text-gray-800 dark:text-gray-200 text-center leading-relaxed">
                {flipped ? summary : card}
              </p>
              {flipped && (
                <div className="mt-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-2 text-xs text-amber-700 dark:text-amber-300 text-center">
                  Placeholder summary. Connect an AI API for real results.
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center gap-2 mt-6">
          <button
            onClick={goPrev}
            disabled={index === 0}
            className="text-white/60 hover:text-white disabled:opacity-30 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Previous card"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex gap-1.5">
            {cards.slice(Math.max(0, index - 3), index + 4).map((_, i) => {
              const dotIndex = Math.max(0, index - 3) + i;
              return (
                <div
                  key={dotIndex}
                  className={`w-2 h-2 rounded-full transition-colors ${dotIndex === index ? 'bg-white' : 'bg-white/30'}`}
                />
              );
            })}
          </div>
          <button
            onClick={goNext}
            disabled={index === cards.length - 1}
            className="text-white/60 hover:text-white disabled:opacity-30 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Next card"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
