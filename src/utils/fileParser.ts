import type { FileFormatCategory, UploadedDocument } from '../types/process';

/**
 * Client-side file inspection adapter.
 * Ready to be replaced by real backend endpoints:
 *   POST /api/v1/ingest/document  (PDF OCR / PFD bounding boxes)
 *   POST /api/v1/ingest/simulator (.hsc, .bkp, .apw, .dwxmz parser worker)
 */

export function detectFileFormat(fileName: string): {
  category: FileFormatCategory;
  extension: string;
} {
  const lower = fileName.toLowerCase();
  const extMatch = lower.match(/\.[a-z0-9]+$/);
  const extension = extMatch ? extMatch[0] : '';

  if (extension === '.pdf') return { category: 'PDF', extension };
  if (extension === '.hsc' || extension === '.hsz') return { category: 'Aspen HYSYS', extension };
  if (extension === '.bkp' || extension === '.apw' || extension === '.apwz') {
    return { category: 'Aspen Plus', extension };
  }
  if (extension === '.dwxmz' || extension === '.dwxml') return { category: 'DWSIM', extension };
  if (extension === '.xml') return { category: 'DWSIM', extension };
  if (extension === '.csv' || extension === '.json') return { category: 'CSV / JSON', extension };
  return { category: 'Imagen / PFD', extension: extension || '.png' };
}

export async function inspectUploadedFile(file: File): Promise<UploadedDocument> {
  const { category, extension } = detectFileFormat(file.name);
  const uploadedAt = new Date().toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const fileSizeKb = Math.max(1, Math.round(file.size / 1024));

  const isImage = file.type.startsWith('image/') || /\.(png|jpg|jpeg|webp|svg)$/i.test(file.name);
  const isPdf = file.type === 'application/pdf' || extension === '.pdf';
  const isTextReadable = /\.(xml|csv|json|txt)$/i.test(file.name);

  if (isImage) {
    const previewUrl = URL.createObjectURL(file);
    return {
      id: `doc-${Date.now()}`,
      fileName: file.name,
      fileFormat: category,
      fileExtension: extension,
      fileSizeKb,
      uploadedAt,
      previewType: 'image',
      previewUrl,
      rawTextPreview:
        `Imagen original cargada (${fileSizeKb} KB).\n` +
        `• Resolución preservada sin redibujar.\n` +
        `• No se inventan valores numéricos: usa el modo "Anotar" o pega capturas de tablas en el chat (Ctrl+V).`,
      simulatorMeta: {
        fluidPackage: null,
        unitSet: null,
        solverStatus: null,
        revision: 'Original cargado',
      },
      detections: [],
      pins: [],
    };
  }

  if (isPdf) {
    const previewUrl = URL.createObjectURL(file);
    return {
      id: `doc-${Date.now()}`,
      fileName: file.name,
      fileFormat: 'PDF',
      fileExtension: extension,
      fileSizeKb,
      uploadedAt,
      previewType: 'pdf',
      previewUrl,
      rawTextPreview:
        `Documento PDF cargado (${fileSizeKb} KB).\n` +
        `• Visor nativo embebido para preservar fidelidad al archivo original.\n` +
        `• El motor de OCR backend no está conectado en este prototipo frontend; confirma las variables clave desde el chat.`,
      simulatorMeta: {
        fluidPackage: null,
        unitSet: null,
        solverStatus: null,
        revision: 'PDF Original',
      },
      detections: [],
      pins: [],
    };
  }

  if (isTextReadable) {
    const text = await file.text();
    const snippet = text.slice(0, 6000);
    const fluidMatch = text.match(/<PropertyPackage>([^<]+)<\/PropertyPackage>/i);
    const unitMatch = text.match(/<UnitSystem>([^<]+)<\/UnitSystem>/i);
    return {
      id: `doc-${Date.now()}`,
      fileName: file.name,
      fileFormat: category,
      fileExtension: extension,
      fileSizeKb,
      uploadedAt,
      previewType: extension === '.xml' ? 'xml' : 'table',
      rawTextPreview: snippet,
      simulatorMeta: {
        fluidPackage: fluidMatch ? fluidMatch[1].trim() : null,
        unitSet: unitMatch ? unitMatch[1].trim() : null,
        solverStatus: text.toLowerCase().includes('converged') ? 'Converged (detectado en texto)' : null,
        revision: 'Parseo cliente local',
      },
      detections: [],
      pins: [],
    };
  }

  // Binary simulator file (.hsc, .bkp, .apw, .dwxmz)
  return {
    id: `doc-${Date.now()}`,
    fileName: file.name,
    fileFormat: category,
    fileExtension: extension,
    fileSizeKb,
    uploadedAt,
    previewType: 'binary-meta',
    rawTextPreview:
      `Archivo binario de simulación detectado: ${file.name}\n` +
      `• Formato: ${category} (${extension})\n` +
      `• Tamaño: ${fileSizeKb} KB\n` +
      `• Estado de lectura: Pendiente de parser backend (COM / Python HYSYS / Aspen Plus / DWSIM).\n\n` +
      `SIGUIENTE PASO:\n` +
      `Mientras se conecta el servicio de lectura binaria, puedes exportar un Workbook en XML/CSV o pegar capturas con Imp Pant + Ctrl+V en el panel de Chat.`,
    simulatorMeta: {
      fluidPackage: null,
      unitSet: null,
      solverStatus: 'Requiere parser backend',
      revision: 'Binario original',
    },
    detections: [],
    pins: [],
  };
}
