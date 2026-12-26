// Domain models for OptiProcess AI
// Structured cleanly to connect directly to a future parsing backend (Aspen/DWSIM/PDF)
// and process optimization solver API.

export type ActiveRoute = 'viewer' | 'dashboard' | 'audit' | 'chat';

export type DataSourceType =
  | 'Archivo'
  | 'Chat/Captura'
  | 'Demo / Sin confirmar'
  | 'Pendiente';

export type FileFormatCategory =
  | 'PDF'
  | 'Aspen HYSYS'
  | 'Aspen Plus'
  | 'DWSIM'
  | 'Imagen / PFD'
  | 'CSV / JSON';

export interface ProcessVariable {
  id: string;
  tag: string;
  name: string;
  streamOrEquip: string;
  category: 'Flujo' | 'Termodinámica' | 'Energía' | 'Composición' | 'Economía' | 'Especificación';
  value: number | null;
  unit: string;
  targetValue?: number | null;
  source: DataSourceType;
  sourceRef: string;
  confidence?: number; // 0..1 when extracted from OCR / parser
  requiredForOptimization: boolean;
  discrepancyNote?: string;
  updatedAt: string;
}

export interface ConstraintItem {
  id: string;
  equipment: string;
  parameter: string;
  minLimit: string;
  maxLimit: string;
  currentValue: string;
  status: 'En rango' | 'Cerca del límite' | 'Excedido' | 'Pendiente';
  source: DataSourceType;
}

export interface OptimizationOpportunity {
  id: string;
  title: string;
  lever: string;
  estimatedImpact: string;
  energyDelta: string;
  priority: 'Alta' | 'Media' | 'Baja';
  requiredVariables: string[];
  unlocked: boolean;
  isDemoOnly?: boolean;
  rationale: string;
}

export interface DocumentDetectionBox {
  id: string;
  label: string;
  equipmentType: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  status: 'verified' | 'capture' | 'pending';
  note: string;
  linkedVarIds: string[];
}

export interface DocumentPin {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  note: string;
  kind: 'warning' | 'info';
  createdAt: string;
}

export interface UploadedDocument {
  id: string;
  fileName: string;
  fileFormat: FileFormatCategory;
  fileExtension: string;
  fileSizeKb: number;
  uploadedAt: string;
  previewType: 'image' | 'pdf' | 'xml' | 'table' | 'binary-meta';
  previewUrl?: string; // Object URL or imported asset
  rawTextPreview?: string; // XML / JSON / CSV text or parser metadata summary
  simulatorMeta: {
    fluidPackage: string | null;
    unitSet: string | null;
    solverStatus: string | null;
    revision: string | null;
  };
  detections: DocumentDetectionBox[];
  pins: DocumentPin[];
}

export interface ExtractedFieldCandidate {
  id: string;
  variableId: string; // matches ProcessVariable.id or creates new
  label: string;
  streamOrEquip: string;
  detectedValue: string;
  unit: string;
  confidence: number;
  discrepancyNote?: string;
}

export interface CaptureAttachment {
  id: string;
  fileName: string;
  imageUrl: string;
  pastedVia: 'Ctrl+V' | 'Adjunto' | 'Demo';
  capturedAt: string;
  reviewStatus: 'pending_review' | 'confirmed' | 'rejected';
  extractedFields: ExtractedFieldCandidate[];
  rawOcrNote: string;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  requestedFields?: string[];
  captureAttachment?: CaptureAttachment;
}

export interface ParetoPoint {
  scenario: string;
  energyMW: number;
  recoveryPct: number;
  refluxRatio: number;
  isCurrent?: boolean;
  isOptimal?: boolean;
}

export interface SensitivityPoint {
  refluxRatio: number;
  reboilerDutyMW: number;
  condenserDutyMW: number;
  propaneRecoveryPct: number;
  deltaPCaseBar: number;
}

export interface ProcessProject {
  id: string;
  code: string;
  name: string;
  plant: string;
  description: string;
  isDemoModeData: boolean;
  document: UploadedDocument | null;
  variables: ProcessVariable[];
  constraints: ConstraintItem[];
  opportunities: OptimizationOpportunity[];
  messages: ChatMessage[];
  paretoSeries: ParetoPoint[];
  sensitivitySeries: SensitivityPoint[];
}

export interface TraceabilitySummary {
  total: number;
  fromFile: number;
  fromCapture: number;
  fromDemo: number;
  pending: number;
  requiredTotal: number;
  requiredPresent: number;
  completenessPct: number;
  stateLabel: 'Sin archivo' | 'Datos: Parciales' | 'Datos: Demo / Sin confirmar' | 'Datos: Verificados';
  badgeVariant: 'neutral' | 'pending' | 'demo' | 'verified';
  optimizationUnlocked: boolean;
}
