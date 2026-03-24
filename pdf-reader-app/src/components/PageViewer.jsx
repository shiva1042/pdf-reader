import { useRef, useEffect, useState, useCallback, memo } from 'react';
import { HIGHLIGHT_COLORS } from '../utils/constants';

function getHighlightClass(color) {
  const found = HIGHLIGHT_COLORS.find((c) => c.value === color);
  return found ? found.class : HIGHLIGHT_COLORS[0].class;
}

// Renders a single PDF page to canvas with highlight overlays.
// Uses renderTaskRef to track the latest render request and discard stale ones
// when the user rapidly changes pages or zoom level.
const PageViewer = memo(function PageViewer({ pdfDoc, pageNumber, scale, fitToWidth, highlights = [], onAddHighlight, onRemoveHighlight, highlightColor }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const [rendering, setRendering] = useState(false);
  const renderTaskRef = useRef(0);

  const doRender = useCallback(async () => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!pdfDoc || !canvas || !wrapper) return;

    const taskId = ++renderTaskRef.current;
    setRendering(true);

    try {
      const page = await pdfDoc.getPage(pageNumber);
      if (taskId !== renderTaskRef.current) return;

      const viewport = page.getViewport({ scale: 1 });
      const containerWidth = wrapper.clientWidth || window.innerWidth;

      let effectiveScale = scale;
      if (fitToWidth) {
        effectiveScale = (containerWidth / viewport.width) * scale;
      }

      const dpr = window.devicePixelRatio || 1;
      const scaledViewport = page.getViewport({ scale: effectiveScale });

      canvas.width = Math.floor(scaledViewport.width * dpr);
      canvas.height = Math.floor(scaledViewport.height * dpr);
      canvas.style.width = Math.floor(scaledViewport.width) + 'px';
      canvas.style.height = Math.floor(scaledViewport.height) + 'px';

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (taskId !== renderTaskRef.current) return;

      await page.render({
        canvasContext: ctx,
        viewport: scaledViewport,
      }).promise;

      if (taskId === renderTaskRef.current) {
        setRendering(false);
      }
    } catch (err) {
      if (taskId === renderTaskRef.current) {
        if (err.name !== 'RenderingCancelledException') {
          console.error('Render error:', err);
        }
        setRendering(false);
      }
    }
  }, [pdfDoc, pageNumber, scale, fitToWidth]);

  useEffect(() => {
    doRender();
  }, [doRender]);

  useEffect(() => {
    const onResize = () => doRender();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [doRender]);

  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const text = selection.toString().trim();
    if (!text || text.length < 2) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const canvasRect = canvasEl.getBoundingClientRect();

    if (canvasRect.width > 0) {
      onAddHighlight?.({
        text,
        color: highlightColor || 'yellow',
        x: ((rect.left - canvasRect.left) / canvasRect.width) * 100,
        y: ((rect.top - canvasRect.top) / canvasRect.height) * 100,
        width: (rect.width / canvasRect.width) * 100,
        height: (rect.height / canvasRect.height) * 100,
      });
    }
    selection.removeAllRanges();
  };

  return (
    <div ref={wrapperRef} className="relative inline-block w-full">
      <canvas
        ref={canvasRef}
        className="block mx-auto"
        style={{ opacity: rendering ? 0.5 : 1, transition: 'opacity 0.2s' }}
        role="img"
        aria-label={`PDF page ${pageNumber}`}
      />
      {/* Highlight overlays positioned relative to canvas */}
      {highlights.map((h) => (
        <div
          key={h.id}
          className={`absolute ${getHighlightClass(h.color)} rounded-sm group cursor-pointer`}
          style={{
            left: `${h.x}%`,
            top: `${h.y}%`,
            width: `${h.width}%`,
            height: `${h.height}%`,
          }}
          title={h.text}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveHighlight?.(h.id);
            }}
            className="absolute -top-3 -right-3 w-5 h-5 bg-red-500 text-white rounded-full text-xs hidden group-hover:flex items-center justify-center shadow-sm hover:bg-red-600"
            aria-label={`Remove highlight: ${h.text?.slice(0, 30)}`}
          >
            x
          </button>
        </div>
      ))}
      {/* Text selection layer */}
      <div
        className="absolute inset-0 cursor-text"
        onMouseUp={handleTextSelect}
        onTouchEnd={handleTextSelect}
        role="presentation"
      />
      {rendering && (
        <div className="absolute inset-0 flex items-center justify-center" aria-live="polite">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" role="status">
            <span className="sr-only">Loading page...</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default PageViewer;
