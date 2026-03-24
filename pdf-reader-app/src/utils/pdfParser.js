import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export async function loadPdf(source) {
  if (!source || (!source.data && !source.url)) {
    throw new Error('Invalid PDF source: must provide data or url');
  }
  const loadingTask = pdfjsLib.getDocument(source);
  const pdf = await loadingTask.promise;
  return pdf;
}

export async function getPageText(pdfDoc, pageNumber) {
  try {
    const page = await pdfDoc.getPage(pageNumber);
    const textContent = await page.getTextContent();
    return textContent.items.map((item) => item.str).join(' ');
  } catch {
    return '';
  }
}
