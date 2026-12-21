import { useCallback, type MouseEvent } from 'react';
import { generatePDF } from '../utils/pdfGenerator';

export function usePdfDownload(filename: string) {
  return useCallback((event: MouseEvent<HTMLButtonElement>) => generatePDF({
    filename,
    elementId: 'report-content',
    element: event.currentTarget.closest<HTMLElement>('#report-content'),
    excludeSelectors: ['header', 'footer', '.no-pdf'],
  }), [filename]);
}
