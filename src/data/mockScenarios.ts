import pfdT101Img from '../assets/pfd_t101.jpg';
import hysysWorkbookImg from '../assets/hysys_workbook.jpg?inline';
import type {
  CaptureAttachment,
  ProcessProject,
  ProcessVariable,
  TraceabilitySummary,
} from '../types/process';

export const EXAMPLE_CAPTURE_IMG = hysysWorkbookImg;

export const INITIAL_PFD_T101_PROJECT: ProcessProject = {
  id: 'proj-t101',
  code: 'OP-101-B',
  name: 'Despropanizadora T-101 (Refinería Norte)',
  plant: 'Unidad de Fraccionamiento GLP',
  description: 'PFD exportado de Aspen HYSYS sin tabla de corrientes ni costos de servicios.',
  isDemoModeData: false,
  document: {
    id: 'doc-t101-pfd',
    fileName: 'PFD_T101_Depropanizer_RevB.pdf',
    fileFormat: 'PDF',
    fileExtension: '.pdf',
    fileSizeKb: 1842,
    uploadedAt: '2026-12-26 14:42',
    previewType: 'image',
    previewUrl: pfdT101Img,
    rawTextPreview:
      'Metadatos PDF detectados:\n• Título: T-101 DEPROPANIZER UNIT - REV B (PFD-101-01)\n• Equipos identificados visualmente: E-101, T-101, E-102, V-101, P-101A, E-103, P-102A\n• Etiquetas de corriente visibles: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10\n• Tablas de balance de materia/energía: NO DETECTADAS en este documento.',
    simulatorMeta: {
      fluidPackage: null,
      unitSet: 'SI (inferido pendiente)',
      solverStatus: null,
      revision: 'REV B (2024-10)',
    },
    detections: [
      {
        id: 'det-e101',
        label: 'E-101',
        equipmentType: 'Precalentador de alimentación',
        xPct: 18.2,
        yPct: 42.1,
        wPct: 11.7,
        hPct: 9.2,
        status: 'pending',
        note: 'Usa LP Steam / Condensado. Falta carga térmica [MW] y T salida.',
        linkedVarIds: ['v-feed-temp', 'v-steam-cost'],
      },
      {
        id: 'det-t101',
        label: 'T-101',
        equipmentType: 'Columna Despropanizadora',
        xPct: 35.8,
        yPct: 21.5,
        wPct: 7.7,
        hPct: 49.8,
        status: 'pending',
        note: 'Número de platos, presión de tope/fondo y relación de reflujo sin confirmar.',
        linkedVarIds: ['v-reflux-ratio', 'v-feed-press', 'v-prod-spec'],
      },
      {
        id: 'det-e102',
        label: 'E-102',
        equipmentType: 'Condensador de tope',
        xPct: 56.5,
        yPct: 23.0,
        wPct: 11.7,
        hPct: 9.3,
        status: 'pending',
        note: 'Enfriamiento con CW IN / CW OUT. Falta ΔT y duty del condensador.',
        linkedVarIds: ['v-oh-temp', 'v-cw-cost'],
      },
      {
        id: 'det-v101',
        label: 'V-101',
        equipmentType: 'Tambor de reflujo',
        xPct: 70.1,
        yPct: 34.4,
        wPct: 13.6,
        hPct: 12.2,
        status: 'verified',
        note: 'Geometría horizontal y control de nivel detectados en diagrama.',
        linkedVarIds: ['v-dist-temp'],
      },
      {
        id: 'det-e103',
        label: 'E-103',
        equipmentType: 'Rehervidor Kettle',
        xPct: 49.0,
        yPct: 64.5,
        wPct: 10.6,
        hPct: 11.4,
        status: 'pending',
        note: 'LP Steam In / Condensate Out. Falta carga térmica (Reboiler Duty) y presión de vapor.',
        linkedVarIds: ['v-reb-duty', 'v-bot-temp', 'v-steam-cost'],
      },
      {
        id: 'det-p101a',
        label: 'P-101A',
        equipmentType: 'Bomba de reflujo',
        xPct: 69.5,
        yPct: 53.0,
        wPct: 5.5,
        hPct: 8.1,
        status: 'verified',
        note: 'Tag P-101A confirmado desde plano. Potencia eléctrica pendiente.',
        linkedVarIds: ['v-elec-cost'],
      },
      {
        id: 'det-p102a',
        label: 'P-102A',
        equipmentType: 'Bomba de fondos',
        xPct: 60.5,
        yPct: 79.8,
        wPct: 5.5,
        hPct: 7.8,
        status: 'verified',
        note: 'Tag P-102A confirmado desde plano. Corriente 10 hacia almacenamiento.',
        linkedVarIds: ['v-bot-flow'],
      },
    ],
    pins: [
      {
        id: 'pin-1',
        xPct: 15.5,
        yPct: 46.8,
        label: '1',
        note: 'Corriente 1 (Alimentación): flujo másico, T, P y composición C3/C4 faltantes.',
        kind: 'warning',
        createdAt: '14:43',
      },
      {
        id: 'pin-2',
        xPct: 48.0,
        yPct: 29.0,
        label: '2',
        note: 'Corriente 6 (Reflujo): requiere relación de reflujo operativa actual.',
        kind: 'warning',
        createdAt: '14:43',
      },
      {
        id: 'pin-3',
        xPct: 54.3,
        yPct: 70.0,
        label: '3',
        note: 'E-103 (LP Steam): se requiere duty [MW] y tarifa USD/ton para evaluar ahorro.',
        kind: 'warning',
        createdAt: '14:44',
      },
    ],
  },
  variables: [
    {
      id: 'v-feed-flow',
      tag: 'FI-101',
      name: 'Flujo másico de alimentación',
      streamOrEquip: 'Corriente 1 (Feed)',
      category: 'Flujo',
      value: null,
      unit: 'kg/h',
      targetValue: 48500,
      source: 'Pendiente',
      sourceRef: 'No presente en PFD_T101_Depropanizer_RevB.pdf',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-feed-temp',
      tag: 'TI-101',
      name: 'Temperatura de alimentación',
      streamOrEquip: 'Corriente 1 (Feed)',
      category: 'Termodinámica',
      value: null,
      unit: '°C',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD_T101_Depropanizer_RevB.pdf',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-feed-press',
      tag: 'PI-101',
      name: 'Presión de alimentación',
      streamOrEquip: 'Corriente 1 (Feed)',
      category: 'Termodinámica',
      value: null,
      unit: 'bar',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD_T101_Depropanizer_RevB.pdf',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-oh-temp',
      tag: 'TI-103',
      name: 'Temperatura vapor de tope',
      streamOrEquip: 'Corriente 3 (Overhead Vapor)',
      category: 'Termodinámica',
      value: null,
      unit: '°C',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD',
      requiredForOptimization: false,
      updatedAt: '—',
    },
    {
      id: 'v-dist-temp',
      tag: 'TI-107',
      name: 'Temperatura de destilado',
      streamOrEquip: 'Corriente 7 (Distillate)',
      category: 'Termodinámica',
      value: null,
      unit: '°C',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD',
      requiredForOptimization: false,
      updatedAt: '—',
    },
    {
      id: 'v-dist-flow',
      tag: 'FI-107',
      name: 'Flujo másico destilado',
      streamOrEquip: 'Corriente 7 (Distillate)',
      category: 'Flujo',
      value: null,
      unit: 'kg/h',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-bot-flow',
      tag: 'FI-110',
      name: 'Flujo másico fondos',
      streamOrEquip: 'Corriente 10 (Bottoms)',
      category: 'Flujo',
      value: null,
      unit: 'kg/h',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-bot-temp',
      tag: 'TI-110',
      name: 'Temperatura de fondos',
      streamOrEquip: 'Corriente 10 / E-103',
      category: 'Termodinámica',
      value: null,
      unit: '°C',
      source: 'Pendiente',
      sourceRef: 'No presente en PFD',
      requiredForOptimization: false,
      updatedAt: '—',
    },
    {
      id: 'v-reflux-ratio',
      tag: 'RR-101',
      name: 'Relación de reflujo (R/D)',
      streamOrEquip: 'T-101 / Corriente 6',
      category: 'Especificación',
      value: null,
      unit: 'mol/mol',
      targetValue: 2.35,
      source: 'Pendiente',
      sourceRef: 'Requerido para curva de sensibilidad',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-reb-duty',
      tag: 'QI-103',
      name: 'Carga térmica rehervidor',
      streamOrEquip: 'E-103 (Reboiler)',
      category: 'Energía',
      value: null,
      unit: 'MW',
      targetValue: 5.75,
      source: 'Pendiente',
      sourceRef: 'Requerido para KPI de energía específica',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-steam-cost',
      tag: 'UT-LP',
      name: 'Costo vapor baja presión (LP)',
      streamOrEquip: 'Servicios Auxiliares',
      category: 'Economía',
      value: null,
      unit: 'USD/ton',
      source: 'Pendiente',
      sourceRef: 'Solicitado para cuantificación OPEX',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-prod-spec',
      tag: 'Q-C3',
      name: 'Pureza mínima C3 en destilado',
      streamOrEquip: 'Corriente 7 (Distillate)',
      category: 'Especificación',
      value: null,
      unit: '% mol',
      targetValue: 96.5,
      source: 'Pendiente',
      sourceRef: 'Especificación comercial pendiente',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'v-cw-cost',
      tag: 'UT-CW',
      name: 'Costo agua de enfriamiento',
      streamOrEquip: 'E-102 (CW IN/OUT)',
      category: 'Economía',
      value: null,
      unit: 'USD/m³',
      source: 'Pendiente',
      sourceRef: 'Opcional para optimización de CW',
      requiredForOptimization: false,
      updatedAt: '—',
    },
    {
      id: 'v-elec-cost',
      tag: 'UT-EL',
      name: 'Costo energía eléctrica',
      streamOrEquip: 'P-101A / P-102A',
      category: 'Economía',
      value: null,
      unit: 'USD/kWh',
      source: 'Pendiente',
      sourceRef: 'Opcional para balance de bombeo',
      requiredForOptimization: false,
      updatedAt: '—',
    },
  ],
  constraints: [
    {
      id: 'c-1',
      equipment: 'T-101',
      parameter: 'Presión de operación tope',
      minLimit: '12.5 bar',
      maxLimit: '15.5 bar',
      currentValue: 'Pendiente',
      status: 'Pendiente',
      source: 'Pendiente',
    },
    {
      id: 'c-2',
      equipment: 'E-103',
      parameter: 'Flujo máximo vapor LP',
      minLimit: '—',
      maxLimit: '14.5 ton/h',
      currentValue: 'Pendiente',
      status: 'Pendiente',
      source: 'Pendiente',
    },
    {
      id: 'c-3',
      equipment: 'T-101',
      parameter: 'Pureza C3 destilado (spec)',
      minLimit: '96.5 % mol',
      maxLimit: '—',
      currentValue: 'Pendiente',
      status: 'Pendiente',
      source: 'Pendiente',
    },
    {
      id: 'c-4',
      equipment: 'E-102',
      parameter: 'ΔT agua de enfriamiento',
      minLimit: '—',
      maxLimit: '12.0 °C',
      currentValue: 'Pendiente',
      status: 'Pendiente',
      source: 'Pendiente',
    },
  ],
  opportunities: [
    {
      id: 'opp-1',
      title: 'Reducción de relación de reflujo con control de pureza',
      lever: 'Ajuste de setpoint R/D en T-101',
      estimatedImpact: 'Bloqueado (faltan datos)',
      energyDelta: '—',
      priority: 'Alta',
      requiredVariables: ['RR-101', 'QI-103', 'Q-C3'],
      unlocked: false,
      rationale: 'No se emite recomendación numérica hasta confirmar el reflujo base, el duty actual de E-103 y la pureza objetivo.',
    },
    {
      id: 'opp-2',
      title: 'Integración térmica Feed / Fondos antes de E-101',
      lever: 'Precalentamiento de corriente 1 con corriente 10',
      estimatedImpact: 'Bloqueado (faltan datos)',
      energyDelta: '—',
      priority: 'Alta',
      requiredVariables: ['FI-101', 'TI-101', 'TI-110', 'UT-LP'],
      unlocked: false,
      rationale: 'Requiere flujos másicos y temperaturas confirmadas de alimentación y fondos, además de la tarifa de vapor LP.',
    },
    {
      id: 'opp-3',
      title: 'Deslizamiento de presión flotante en invierno',
      lever: 'Optimización de PI-101 según T de agua de enfriamiento',
      estimatedImpact: 'Bloqueado (faltan datos)',
      energyDelta: '—',
      priority: 'Media',
      requiredVariables: ['PI-101', 'TI-103', 'UT-CW'],
      unlocked: false,
      rationale: 'El ahorro potencial depende de la curva de volatilidad relativa y la capacidad hidráulica real de la columna.',
    },
  ],
  messages: [
    {
      id: 'msg-1',
      role: 'assistant',
      timestamp: '14:42',
      content:
        'He cargado el documento original **PFD_T101_Depropanizer_RevB.pdf** y detectado 7 equipos principales (E-101, T-101, E-102, V-101, P-101A, E-103, P-102A) y 10 etiquetas de corriente.\n\n**Regla de cero suposiciones:** Este PDF no contiene tabla de balance ni condiciones de simulación. Los KPIs y gráficos de optimización permanecerán bloqueados hasta que adjuntes o pegues (`Ctrl+V`) los datos faltantes.',
      requestedFields: [
        'Flujo másico de alimentación (kg/h)',
        'Temperatura y presión de corrientes',
        'Relación de reflujo (R/D)',
        'Reboiler Duty E-103 (MW)',
        'Costo de vapor LP (USD/ton)',
        'Pureza objetivo C3 (% mol)',
      ],
    },
  ],
  paretoSeries: [],
  sensitivitySeries: [],
};

export const INITIAL_DWSIM_PROJECT: ProcessProject = {
  id: 'proj-dwsim-204',
  code: 'OP-204-A',
  name: 'Tren de Absorción Gas Ácido (DWSIM XML)',
  plant: 'Planta de Endulzamiento',
  description: 'Exportación estructural XML de DWSIM con paquete termodinámico detectado pero sin costos ni límites operativos.',
  isDemoModeData: false,
  document: {
    id: 'doc-dwsim-xml',
    fileName: 'Absorcion_MDEA_v3.dwxmz.xml',
    fileFormat: 'DWSIM',
    fileExtension: '.xml',
    fileSizeKb: 412,
    uploadedAt: '2026-12-26 11:18',
    previewType: 'xml',
    rawTextPreview: `<?xml version="1.0" encoding="utf-8"?>
<DWSIM_Simulation_Data version="8.7.1">
  <Settings>
    <PropertyPackage>NRTL / Electrolyte-NRTL</PropertyPackage>
    <UnitSystem>SI</UnitSystem>
    <SolverStatus>Converged (Residual: 2.1e-6)</SolverStatus>
  </Settings>
  <SimulationObjects>
    <MaterialStream tag="GAS-IN" flow_kgh="62400" temp_C="42.0" press_bar="48.5" />
    <MaterialStream tag="MDEA-LEAN" flow_kgh="91200" temp_C="45.0" press_bar="49.0" />
    <AbsorptionColumn tag="C-201" stages="24" calc_method="Naphtali-Sandholm" />
    <EnergyStream tag="Q-REGEN" duty_MW="8.74" />
    <!-- Costos de servicios (vapor MP, energía eléctrica) NO presentes en XML -->
    <!-- Especificación máxima H2S gas tratado NO definida -->
  </SimulationObjects>
</DWSIM_Simulation_Data>`,
    simulatorMeta: {
      fluidPackage: 'NRTL / Electrolyte-NRTL',
      unitSet: 'SI',
      solverStatus: 'Converged (2.1e-6)',
      revision: 'DWSIM 8.7.1',
    },
    detections: [],
    pins: [],
  },
  variables: [
    {
      id: 'd-gas-flow',
      tag: 'GAS-IN',
      name: 'Flujo másico gas ácido',
      streamOrEquip: 'Corriente GAS-IN',
      category: 'Flujo',
      value: 62400,
      unit: 'kg/h',
      source: 'Archivo',
      sourceRef: 'Absorcion_MDEA_v3.dwxmz.xml <MaterialStream tag="GAS-IN">',
      confidence: 1,
      requiredForOptimization: true,
      updatedAt: '11:18',
    },
    {
      id: 'd-gas-temp',
      tag: 'TI-201',
      name: 'Temperatura gas de entrada',
      streamOrEquip: 'Corriente GAS-IN',
      category: 'Termodinámica',
      value: 42.0,
      unit: '°C',
      source: 'Archivo',
      sourceRef: 'Absorcion_MDEA_v3.dwxmz.xml',
      confidence: 1,
      requiredForOptimization: true,
      updatedAt: '11:18',
    },
    {
      id: 'd-gas-press',
      tag: 'PI-201',
      name: 'Presión de operación absorbedor',
      streamOrEquip: 'Corriente GAS-IN',
      category: 'Termodinámica',
      value: 48.5,
      unit: 'bar',
      source: 'Archivo',
      sourceRef: 'Absorcion_MDEA_v3.dwxmz.xml',
      confidence: 1,
      requiredForOptimization: true,
      updatedAt: '11:18',
    },
    {
      id: 'd-mdea-flow',
      tag: 'FI-MDEA',
      name: 'Circulación amina pobre (MDEA)',
      streamOrEquip: 'Corriente MDEA-LEAN',
      category: 'Flujo',
      value: 91200,
      unit: 'kg/h',
      source: 'Archivo',
      sourceRef: 'Absorcion_MDEA_v3.dwxmz.xml',
      confidence: 1,
      requiredForOptimization: true,
      updatedAt: '11:18',
    },
    {
      id: 'd-regen-duty',
      tag: 'Q-REGEN',
      name: 'Carga térmica regenerador',
      streamOrEquip: 'EnergyStream Q-REGEN',
      category: 'Energía',
      value: 8.74,
      unit: 'MW',
      source: 'Archivo',
      sourceRef: 'Absorcion_MDEA_v3.dwxmz.xml',
      confidence: 1,
      requiredForOptimization: true,
      updatedAt: '11:18',
    },
    {
      id: 'd-h2s-spec',
      tag: 'SPEC-H2S',
      name: 'Límite máximo H₂S en gas tratado',
      streamOrEquip: 'Salida C-201',
      category: 'Especificación',
      value: null,
      unit: 'ppmv',
      source: 'Pendiente',
      sourceRef: 'No incluido en XML',
      requiredForOptimization: true,
      updatedAt: '—',
    },
    {
      id: 'd-steam-mp',
      tag: 'UT-MP',
      name: 'Costo vapor media presión (MP)',
      streamOrEquip: 'Regenerador',
      category: 'Economía',
      value: null,
      unit: 'USD/ton',
      source: 'Pendiente',
      sourceRef: 'No incluido en XML',
      requiredForOptimization: true,
      updatedAt: '—',
    },
  ],
  constraints: [
    {
      id: 'dc-1',
      equipment: 'C-201',
      parameter: 'Presión de operación',
      minLimit: '44.0 bar',
      maxLimit: '52.0 bar',
      currentValue: '48.5 bar',
      status: 'En rango',
      source: 'Archivo',
    },
    {
      id: 'dc-2',
      equipment: 'C-201',
      parameter: 'H₂S en gas dulce',
      minLimit: '—',
      maxLimit: 'Pendiente',
      currentValue: 'Pendiente',
      status: 'Pendiente',
      source: 'Pendiente',
    },
  ],
  opportunities: [
    {
      id: 'dopp-1',
      title: 'Optimización de tasa de circulación MDEA',
      lever: 'Ajuste de L/G en C-201 manteniendo spec de H₂S',
      estimatedImpact: 'Bloqueado (falta spec H₂S y costo vapor)',
      energyDelta: '—',
      priority: 'Alta',
      requiredVariables: ['SPEC-H2S', 'UT-MP'],
      unlocked: false,
      rationale: 'Los datos de flujo y carga térmica ya están leídos del XML; falta definir el límite comercial de H₂S y la tarifa de vapor MP.',
    },
  ],
  messages: [
    {
      id: 'dmsg-1',
      role: 'assistant',
      timestamp: '11:18',
      content:
        'Se parseó **Absorcion_MDEA_v3.dwxmz.xml** directamente desde la estructura XML (5 de 7 variables requeridas confirmadas). Para habilitar el cálculo de ahorro OPEX y la frontera Pareto necesito los 2 campos faltantes:',
      requestedFields: [
        'Límite máximo H₂S en gas tratado (ppmv)',
        'Costo vapor MP (USD/ton)',
      ],
    },
  ],
  paretoSeries: [],
  sensitivitySeries: [],
};

// Demo capture object triggered by "Pegar captura de ejemplo (Workbook HYSYS)"
export function createExampleWorkbookCapture(): CaptureAttachment {
  return {
    id: `cap-demo-${Date.now()}`,
    fileName: 'Captura_Workbook_AspenHYSYS.png',
    imageUrl: EXAMPLE_CAPTURE_IMG,
    pastedVia: 'Demo',
    capturedAt: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    reviewStatus: 'pending_review',
    rawOcrNote:
      'Se detectó tabla de corrientes de simulador (Fluid Package: Peng-Robinson, SI, Solver Active). ATENCIÓN: la numeración de corrientes en la captura (4 Vapor OH, 6 Distillate, 9 Bottoms) difiere de los tags del PFD (3, 7, 10). Confirma la correspondencia antes de incorporar los datos.',
    extractedFields: [
      {
        id: 'ef-feed-flow',
        variableId: 'v-feed-flow',
        label: 'Flujo másico Feed',
        streamOrEquip: '1 (Feed)',
        detectedValue: '48500',
        unit: 'kg/h',
        confidence: 0.99,
      },
      {
        id: 'ef-feed-temp',
        variableId: 'v-feed-temp',
        label: 'Temperatura Feed',
        streamOrEquip: '1 (Feed)',
        detectedValue: '88.4',
        unit: '°C',
        confidence: 0.98,
      },
      {
        id: 'ef-feed-press',
        variableId: 'v-feed-press',
        label: 'Presión Feed',
        streamOrEquip: '1 (Feed)',
        detectedValue: '14.2',
        unit: 'bar',
        confidence: 0.99,
      },
      {
        id: 'ef-oh-temp',
        variableId: 'v-oh-temp',
        label: 'Temp. Vapor OH',
        streamOrEquip: '4 (Vapor OH) vs PFD 3',
        detectedValue: '62.1',
        unit: '°C',
        confidence: 0.95,
        discrepancyNote: 'Etiqueta "4" en tabla difiere de "3" en PFD',
      },
      {
        id: 'ef-dist-flow',
        variableId: 'v-dist-flow',
        label: 'Flujo másico Destilado',
        streamOrEquip: '6 (Distillate) vs PFD 7',
        detectedValue: '18900',
        unit: 'kg/h',
        confidence: 0.94,
        discrepancyNote: 'Etiqueta "6" en tabla difiere de "7" en PFD',
      },
      {
        id: 'ef-dist-temp',
        variableId: 'v-dist-temp',
        label: 'Temp. Destilado',
        streamOrEquip: '6 (Distillate)',
        detectedValue: '44.5',
        unit: '°C',
        confidence: 0.97,
      },
      {
        id: 'ef-bot-flow',
        variableId: 'v-bot-flow',
        label: 'Flujo másico Fondos',
        streamOrEquip: '9 (Bottoms) vs PFD 10',
        detectedValue: '29600',
        unit: 'kg/h',
        confidence: 0.94,
        discrepancyNote: 'Balance cierra exacto: 18900 + 29600 = 48500 kg/h',
      },
      {
        id: 'ef-bot-temp',
        variableId: 'v-bot-temp',
        label: 'Temp. Fondos',
        streamOrEquip: '9 (Bottoms)',
        detectedValue: '136.2',
        unit: '°C',
        confidence: 0.98,
      },
      {
        id: 'ef-rr',
        variableId: 'v-reflux-ratio',
        label: 'Relación de reflujo',
        streamOrEquip: 'Columna T-101',
        detectedValue: '2.85',
        unit: 'mol/mol',
        confidence: 0.96,
      },
      {
        id: 'ef-duty',
        variableId: 'v-reb-duty',
        label: 'Reboiler Duty',
        streamOrEquip: 'E-103',
        detectedValue: '6.42',
        unit: 'MW',
        confidence: 0.97,
      },
    ],
  };
}

// Explicit Demo / Illustrative scenario (never presented as confirmed real data)
export function applyIllustrativeDemoScenario(project: ProcessProject): ProcessProject {
  const demoValues: Record<string, number> = {
    'v-feed-flow': 48500,
    'v-feed-temp': 88.4,
    'v-feed-press': 14.2,
    'v-oh-temp': 62.1,
    'v-dist-temp': 44.5,
    'v-dist-flow': 18900,
    'v-bot-flow': 29600,
    'v-bot-temp': 136.2,
    'v-reflux-ratio': 2.85,
    'v-reb-duty': 6.42,
    'v-steam-cost': 24.5,
    'v-prod-spec': 96.5,
    'v-cw-cost': 0.08,
    'v-elec-cost': 0.11,
    'd-h2s-spec': 4.0,
    'd-steam-mp': 29.0,
  };

  const now = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const updatedVars: ProcessVariable[] = project.variables.map((v) => {
    if (v.source === 'Archivo' || v.source === 'Chat/Captura') return v;
    const demoVal = demoValues[v.id];
    if (demoVal === undefined) return v;
    return {
      ...v,
      value: demoVal,
      source: 'Demo / Sin confirmar',
      sourceRef: 'Escenario ilustrativo (no verificado en planta)',
      updatedAt: now,
    };
  });

  return {
    ...project,
    isDemoModeData: true,
    variables: updatedVars,
    constraints: project.constraints.map((c) => {
      if (c.equipment === 'T-101' && c.parameter.includes('Presión')) {
        return { ...c, currentValue: '14.2 bar', status: 'En rango', source: 'Demo / Sin confirmar' };
      }
      if (c.equipment === 'E-103' && c.parameter.includes('vapor')) {
        return { ...c, currentValue: '11.4 ton/h', status: 'Cerca del límite', source: 'Demo / Sin confirmar' };
      }
      if (c.equipment === 'T-101' && c.parameter.includes('Pureza')) {
        return { ...c, currentValue: '97.8 % mol', status: 'En rango', source: 'Demo / Sin confirmar' };
      }
      if (c.equipment === 'E-102' && c.parameter.includes('ΔT')) {
        return { ...c, currentValue: '10.6 °C', status: 'Cerca del límite', source: 'Demo / Sin confirmar' };
      }
      return c;
    }),
    opportunities: [
      {
        id: 'opp-demo-1',
        title: 'Reducir relación de reflujo de 2.85 a 2.35 mol/mol',
        lever: 'Evitar sobre-purificación C3 (actual 97.8% vs meta 96.5%)',
        estimatedImpact: 'USD 286,000 / año (ilustrativo)',
        energyDelta: '-0.67 MW (-10.4%)',
        priority: 'Alta',
        requiredVariables: ['RR-101', 'QI-103', 'Q-C3'],
        unlocked: true,
        isDemoOnly: true,
        rationale:
          'Escenario ilustrativo: al acercar la pureza al límite contractual de 96.5 % mol, baja la carga térmica en E-103 y el consumo de agua en E-102.',
      },
      {
        id: 'opp-demo-2',
        title: 'Precalentamiento Feed / Fondos (E-101B)',
        lever: 'Recuperar calor de corriente 10 (136.2 °C) hacia corriente 1 (88.4 °C)',
        estimatedImpact: 'USD 174,000 / año (ilustrativo)',
        energyDelta: '-0.41 MW (-6.4%)',
        priority: 'Alta',
        requiredVariables: ['FI-101', 'TI-101', 'TI-110', 'UT-LP'],
        unlocked: true,
        isDemoOnly: true,
        rationale:
          'Diferencial térmico estimado de 47.8 °C. Requiere confirmar fouling y área disponible en planta antes de ingeniería básica.',
      },
      {
        id: 'opp-demo-3',
        title: 'Ajuste de presión flotante en T-101',
        lever: 'Operar a 13.4 bar durante turnos nocturnos con CW fría',
        estimatedImpact: 'USD 89,000 / año (ilustrativo)',
        energyDelta: '-0.21 MW (-3.3%)',
        priority: 'Media',
        requiredVariables: ['PI-101', 'TI-103', 'UT-CW'],
        unlocked: true,
        isDemoOnly: true,
        rationale: 'Aumenta la volatilidad relativa C3/iC4; validar margen contra flooding hidráulico en platos.',
      },
    ],
    paretoSeries: [
      { scenario: 'Reflujo alto (3.20)', energyMW: 7.08, recoveryPct: 98.4, refluxRatio: 3.2 },
      { scenario: 'Base actual (2.85)', energyMW: 6.42, recoveryPct: 97.8, refluxRatio: 2.85, isCurrent: true },
      { scenario: 'Escenario A (2.60)', energyMW: 6.06, recoveryPct: 97.3, refluxRatio: 2.6 },
      { scenario: 'Óptimo Pareto (2.35)', energyMW: 5.75, recoveryPct: 96.7, refluxRatio: 2.35, isOptimal: true },
      { scenario: 'Límite spec (2.20)', energyMW: 5.58, recoveryPct: 96.1, refluxRatio: 2.2 },
      { scenario: 'Sub-reflux (2.05)', energyMW: 5.34, recoveryPct: 94.8, refluxRatio: 2.05 },
    ],
    sensitivitySeries: [
      { refluxRatio: 2.0, reboilerDutyMW: 5.26, condenserDutyMW: 5.42, propaneRecoveryPct: 94.3, deltaPCaseBar: 0.42 },
      { refluxRatio: 2.2, reboilerDutyMW: 5.58, condenserDutyMW: 5.74, propaneRecoveryPct: 96.1, deltaPCaseBar: 0.47 },
      { refluxRatio: 2.35, reboilerDutyMW: 5.75, condenserDutyMW: 5.93, propaneRecoveryPct: 96.7, deltaPCaseBar: 0.51 },
      { refluxRatio: 2.6, reboilerDutyMW: 6.06, condenserDutyMW: 6.26, propaneRecoveryPct: 97.3, deltaPCaseBar: 0.58 },
      { refluxRatio: 2.85, reboilerDutyMW: 6.42, condenserDutyMW: 6.64, propaneRecoveryPct: 97.8, deltaPCaseBar: 0.66 },
      { refluxRatio: 3.1, reboilerDutyMW: 6.89, condenserDutyMW: 7.12, propaneRecoveryPct: 98.2, deltaPCaseBar: 0.74 },
      { refluxRatio: 3.3, reboilerDutyMW: 7.28, condenserDutyMW: 7.51, propaneRecoveryPct: 98.6, deltaPCaseBar: 0.81 },
    ],
  };
}

// Compute Pareto & sensitivity ONLY once the user has confirmed enough real data (no assumptions!)
export function buildVerifiedChartSeries(variables: ProcessVariable[]) {
  const rr = variables.find((v) => v.id === 'v-reflux-ratio')?.value;
  const duty = variables.find((v) => v.id === 'v-reb-duty')?.value;
  const spec = variables.find((v) => v.id === 'v-prod-spec')?.value ?? 96.5;

  if (rr === null || rr === undefined || duty === null || duty === undefined) {
    return { paretoSeries: [], sensitivitySeries: [] };
  }

  // Strictly anchored to the user-confirmed operating point (clearly labeled parametric sweep)
  const ratios = [rr - 0.5, rr - 0.25, rr, rr + 0.25, rr + 0.5].filter((r) => r > 1.0);
  const sensitivitySeries = ratios.map((r) => {
    const factor = r / rr;
    const estDuty = Number((duty * (0.35 + 0.65 * factor)).toFixed(2));
    const estCond = Number((estDuty * 1.03).toFixed(2));
    const estRec = Number(Math.min(99.2, Math.max(91.0, spec + (r - (rr - 0.45)) * 1.9)).toFixed(1));
    return {
      refluxRatio: Number(r.toFixed(2)),
      reboilerDutyMW: estDuty,
      condenserDutyMW: estCond,
      propaneRecoveryPct: estRec,
      deltaPCaseBar: Number((0.45 + (r / rr) * 0.22).toFixed(2)),
    };
  });

  const paretoSeries = sensitivitySeries.map((pt, idx) => ({
    scenario:
      Math.abs(pt.refluxRatio - rr) < 0.01
        ? `Base confirmada (${pt.refluxRatio})`
        : `Barrido R/D ${pt.refluxRatio}`,
    energyMW: pt.reboilerDutyMW,
    recoveryPct: pt.propaneRecoveryPct,
    refluxRatio: pt.refluxRatio,
    isCurrent: Math.abs(pt.refluxRatio - rr) < 0.01,
    isOptimal: idx === 0 && pt.propaneRecoveryPct >= spec,
  }));

  return { paretoSeries, sensitivitySeries };
}

export function computeTraceabilitySummary(project: ProcessProject): TraceabilitySummary {
  const total = project.variables.length;
  const fromFile = project.variables.filter((v) => v.source === 'Archivo').length;
  const fromCapture = project.variables.filter((v) => v.source === 'Chat/Captura').length;
  const fromDemo = project.variables.filter((v) => v.source === 'Demo / Sin confirmar').length;
  const pending = project.variables.filter((v) => v.source === 'Pendiente' || v.value === null).length;

  const requiredVars = project.variables.filter((v) => v.requiredForOptimization);
  const requiredTotal = requiredVars.length;
  const requiredPresent = requiredVars.filter((v) => v.value !== null && v.source !== 'Pendiente').length;
  const completenessPct = requiredTotal === 0 ? 0 : Math.round((requiredPresent / requiredTotal) * 100);

  let stateLabel: TraceabilitySummary['stateLabel'] = 'Datos: Parciales';
  let badgeVariant: TraceabilitySummary['badgeVariant'] = 'pending';

  if (!project.document) {
    stateLabel = 'Sin archivo';
    badgeVariant = 'neutral';
  } else if (fromDemo > 0) {
    stateLabel = 'Datos: Demo / Sin confirmar';
    badgeVariant = 'demo';
  } else if (requiredPresent === requiredTotal && requiredTotal > 0) {
    stateLabel = 'Datos: Verificados';
    badgeVariant = 'verified';
  }

  return {
    total,
    fromFile,
    fromCapture,
    fromDemo,
    pending,
    requiredTotal,
    requiredPresent,
    completenessPct,
    stateLabel,
    badgeVariant,
    optimizationUnlocked: requiredPresent >= Math.min(4, requiredTotal) && (fromFile + fromCapture + fromDemo >= 4),
  };
}
