import type { SupportedLocale } from '../../config/site';
import { sanitizeFileName } from '../pdf/extractPdf';
import type { CvDocument } from '../types';

export const MAX_DOCX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export class DocxExtractionError extends Error {
  readonly code: 'INVALID_TYPE' | 'FILE_TOO_LARGE' | 'INVALID_HEADER' | 'READ_ERROR';

  constructor(code: DocxExtractionError['code'], message: string) {
    super(message);
    this.name = 'DocxExtractionError';
    this.code = code;
  }
}

function hasZipMagicHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  // Un archivo .docx válido es un paquete OpenXML ZIP (PK\x03\x04)
  return (
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  );
}

/**
 * Extrae exclusivamente texto plano de un archivo .docx 100% en local en el navegador.
 * Nunca renderiza HTML ni ejecuta macros/scripts del documento.
 */
export async function extractDocxDocument(
  file: File,
  locale: SupportedLocale
): Promise<CvDocument> {
  const safeName = sanitizeFileName(file.name);
  const lowerName = safeName.toLowerCase();
  const validMime =
    file.type ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  if (!lowerName.endsWith('.docx') && !validMime) {
    throw new DocxExtractionError(
      'INVALID_TYPE',
      'Solo se admiten documentos Word en formato .docx.'
    );
  }

  if (file.size === 0 || file.size > MAX_DOCX_SIZE_BYTES) {
    throw new DocxExtractionError(
      'FILE_TOO_LARGE',
      'El archivo está vacío o supera el límite máximo de 10 MB.'
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (!hasZipMagicHeader(bytes)) {
    throw new DocxExtractionError(
      'INVALID_HEADER',
      'El archivo no parece ser un .docx válido. Comprueba que no sea un .doc antiguo ni esté dañado.'
    );
  }

  let mammoth: typeof import('mammoth');
  try {
    const mod = await import('mammoth');
    mammoth = ('default' in mod ? mod.default : mod) as typeof import('mammoth');
  } catch {
    throw new DocxExtractionError(
      'READ_ERROR',
      'No se pudo inicializar el lector local de DOCX. Prueba a recargar la página o pegar el texto.'
    );
  }

  try {
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    const cleaned = result.value
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return {
      text: cleaned,
      sourceType: 'docx',
      fileName: safeName,
      locale,
    };
  } catch {
    throw new DocxExtractionError(
      'READ_ERROR',
      'No se pudo leer el contenido del documento .docx. Prueba a exportarlo a PDF o pegar el texto.'
    );
  }
}
