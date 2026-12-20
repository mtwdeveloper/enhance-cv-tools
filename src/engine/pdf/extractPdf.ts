import type { SupportedLocale } from '../../config/site';
import type { CvDocument } from '../types';

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

interface PositionedItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export class PdfExtractionError extends Error {
  readonly code:
    | 'INVALID_TYPE'
    | 'FILE_TOO_LARGE'
    | 'INVALID_HEADER'
    | 'PASSWORD_PROTECTED'
    | 'READ_ERROR';

  constructor(code: PdfExtractionError['code'], message: string) {
    super(message);
    this.name = 'PdfExtractionError';
    this.code = code;
  }
}

/**
 * Elimina cualquier ruta o carácter peligroso del nombre de archivo antes de mostrarlo.
 */
export function sanitizeFileName(rawName: string): string {
  const base = rawName.split(/[\\/]/).pop() ?? 'curriculum.pdf';
  // oxlint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f<>:"|?*]/g, '').trim();
  return cleaned.length > 0 ? cleaned.slice(0, 120) : 'curriculum.pdf';
}

function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // %PDF-
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

/**
 * Agrupa fragmentos de texto en líneas según coordenada Y (de arriba abajo)
 * y los ordena de izquierda a derecha dentro de cada línea.
 */
function groupItemsIntoLines(items: PositionedItem[]): string[] {
  if (items.length === 0) return [];

  const sorted = [...items].sort((a, b) => {
    const yDiff = b.y - a.y;
    const tolerance = Math.max(a.height, b.height, 8) * 0.55;
    if (Math.abs(yDiff) > tolerance) return yDiff;
    return a.x - b.x;
  });

  const lines: PositionedItem[][] = [];
  for (const item of sorted) {
    const lastLine = lines[lines.length - 1];
    if (!lastLine) {
      lines.push([item]);
      continue;
    }
    const ref = lastLine[0];
    const tolerance = Math.max(ref.height, item.height, 8) * 0.55;
    if (Math.abs(ref.y - item.y) <= tolerance) {
      lastLine.push(item);
    } else {
      lines.push([item]);
    }
  }

  return lines
    .map((line) => {
      line.sort((a, b) => a.x - b.x);
      let text = '';
      for (let i = 0; i < line.length; i += 1) {
        const current = line[i];
        if (i > 0) {
          const prev = line[i - 1];
          const gap = current.x - (prev.x + prev.width);
          if (
            gap > Math.max(prev.height, 6) * 0.22 &&
            !text.endsWith(' ') &&
            !current.str.startsWith(' ')
          ) {
            text += ' ';
          }
        }
        text += current.str;
      }
      return text.replace(/[ \t]+/g, ' ').trim();
    })
    .filter((line) => line.length > 0);
}

/**
 * Heurística de detección de diseño en 2 columnas:
 * busca una franja vertical vacía (gutter) en la zona central de la página
 * con suficiente texto a ambos lados para leer cada columna por separado.
 */
function extractPageLines(
  items: PositionedItem[],
  pageWidth: number
): {
  lines: string[];
  multiColumn: boolean;
} {
  if (items.length < 18 || pageWidth <= 0) {
    return { lines: groupItemsIntoLines(items), multiColumn: false };
  }

  const minSplit = pageWidth * 0.28;
  const maxSplit = pageWidth * 0.68;
  const gutterWidth = pageWidth * 0.045;
  const steps = 16;

  let bestSplit: number | null = null;
  let bestScore = 0;

  for (let i = 0; i <= steps; i += 1) {
    const candidate = minSplit + ((maxSplit - minSplit) * i) / steps;
    let crossing = 0;
    let leftCount = 0;
    let rightCount = 0;

    for (const item of items) {
      const start = item.x;
      const end = item.x + Math.max(item.width, 1);
      if (start < candidate + gutterWidth / 2 && end > candidate - gutterWidth / 2) {
        crossing += 1;
      } else if (end <= candidate - gutterWidth / 2) {
        leftCount += 1;
      } else if (start >= candidate + gutterWidth / 2) {
        rightCount += 1;
      }
    }

    const totalSides = leftCount + rightCount;
    if (
      crossing <= Math.max(2, items.length * 0.06) &&
      leftCount >= 6 &&
      rightCount >= 6 &&
      Math.min(leftCount, rightCount) / totalSides >= 0.2
    ) {
      const balance = Math.min(leftCount, rightCount) - crossing * 3;
      if (balance > bestScore) {
        bestScore = balance;
        bestSplit = candidate;
      }
    }
  }

  if (bestSplit === null) {
    return { lines: groupItemsIntoLines(items), multiColumn: false };
  }

  const splitX = bestSplit;
  const headerItems: PositionedItem[] = [];
  const leftItems: PositionedItem[] = [];
  const rightItems: PositionedItem[] = [];

  for (const item of items) {
    const start = item.x;
    const end = item.x + Math.max(item.width, 1);
    if (start < splitX && end > splitX) {
      headerItems.push(item);
    } else if (end <= splitX) {
      leftItems.push(item);
    } else {
      rightItems.push(item);
    }
  }

  const lines = [
    ...groupItemsIntoLines(headerItems),
    ...groupItemsIntoLines(leftItems),
    ...groupItemsIntoLines(rightItems),
  ];

  return { lines, multiColumn: true };
}

/**
 * Extrae el texto de un PDF 100% en memoria en el navegador usando PDF.js local.
 * No envía ningún byte a la red ni registra el contenido en consola.
 */
export async function extractPdfDocument(file: File, locale: SupportedLocale): Promise<CvDocument> {
  const safeName = sanitizeFileName(file.name);
  const lowerName = safeName.toLowerCase();

  if (!lowerName.endsWith('.pdf') && file.type !== 'application/pdf') {
    throw new PdfExtractionError('INVALID_TYPE', 'Solo se admiten archivos en formato PDF (.pdf).');
  }

  if (file.size === 0 || file.size > MAX_PDF_SIZE_BYTES) {
    throw new PdfExtractionError(
      'FILE_TOO_LARGE',
      'El archivo está vacío o supera el límite máximo de 10 MB.'
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (!hasPdfMagicHeader(bytes)) {
    throw new PdfExtractionError(
      'INVALID_HEADER',
      'El archivo no parece ser un PDF válido. Comprueba que no esté dañado o renombrado.'
    );
  }

  let pdfjs: typeof import('pdfjs-dist');
  try {
    pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = '/workers/pdf.worker.min.mjs';
  } catch {
    throw new PdfExtractionError(
      'READ_ERROR',
      'No se pudo inicializar el lector local de PDF en este navegador. Prueba a recargar la página o pegar el texto.'
    );
  }

  let loadingTask: ReturnType<typeof pdfjs.getDocument> | null = null;

  try {
    loadingTask = pdfjs.getDocument({
      data: bytes.slice(),
      useSystemFonts: true,
    });
    const pdfDoc = await loadingTask.promise;

    const pageCount = pdfDoc.numPages;
    const allPagesText: string[] = [];
    let multiColumnDetected = false;
    let totalChars = 0;

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();

      const positioned: PositionedItem[] = [];
      for (const rawItem of textContent.items) {
        if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
        const text = rawItem.str.trim();
        if (text.length === 0) continue;

        const transform = Array.isArray(rawItem.transform) ? rawItem.transform : [1, 0, 0, 1, 0, 0];
        const x = Number(transform[4] ?? 0);
        const y = Number(transform[5] ?? 0);
        const height = Math.abs(Number(rawItem.height ?? transform[3] ?? 10)) || 10;
        const width = Math.abs(Number(rawItem.width ?? 0));

        positioned.push({ str: text, x, y, width, height });
      }

      const { lines, multiColumn } = extractPageLines(positioned, viewport.width);
      if (multiColumn) multiColumnDetected = true;

      const pageText = lines.join('\n');
      totalChars += pageText.replace(/\s+/g, '').length;
      if (pageText.length > 0) {
        allPagesText.push(pageText);
      }

      page.cleanup();
    }

    const avgCharsPerPage = pageCount > 0 ? totalChars / pageCount : 0;
    const likelyScanned = totalChars < 60 || avgCharsPerPage < 45;

    return {
      text: allPagesText.join('\n\n'),
      sourceType: 'pdf',
      fileName: safeName,
      pageCount,
      multiColumnDetected,
      likelyScanned,
      locale,
    };
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'name' in error &&
      error.name === 'PasswordException'
    ) {
      throw new PdfExtractionError(
        'PASSWORD_PROTECTED',
        'El PDF está protegido con contraseña. Desbloquéalo antes de analizarlo o pega el texto.'
      );
    }
    throw new PdfExtractionError(
      'READ_ERROR',
      'No se pudo leer el contenido del PDF. Prueba a exportarlo de nuevo o pegar el texto.'
    );
  } finally {
    if (loadingTask) {
      await loadingTask.destroy();
    }
  }
}
