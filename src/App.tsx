import { useMemo, useState } from 'react';
import { AlertTriangle, FlaskConical } from 'lucide-react';
import type {
  ActiveRoute,
  CaptureAttachment,
  ExtractedFieldCandidate,
  ProcessProject,
} from './types/process';
import {
  INITIAL_DWSIM_PROJECT,
  INITIAL_PFD_T101_PROJECT,
  applyIllustrativeDemoScenario,
  buildVerifiedChartSeries,
  computeTraceabilitySummary,
  createExampleWorkbookCapture,
} from './data/mockScenarios';
import { inspectUploadedFile } from './utils/fileParser';
import { TopBar } from './components/TopBar';
import { SidebarNav } from './components/SidebarNav';
import { DocumentViewer } from './components/DocumentViewer';
import { CaptureChatCopilot } from './components/CaptureChatCopilot';
import { OptimizationCharts } from './components/OptimizationCharts';
import { SourceAuditView } from './components/SourceAuditView';
import { UploadModal } from './components/UploadModal';

function nowTime() {
  return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export function App() {
  const [projects, setProjects] = useState<ProcessProject[]>([
    INITIAL_PFD_T101_PROJECT,
    INITIAL_DWSIM_PROJECT,
  ]);
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_PFD_T101_PROJECT.id);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('viewer');
  const [presentationMode, setPresentationMode] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];

  const trace = useMemo(
    () => computeTraceabilitySummary(activeProject),
    [activeProject]
  );

  const pendingCapturesCount = useMemo(
    () =>
      activeProject.messages.filter(
        (m) => m.captureAttachment?.reviewStatus === 'pending_review'
      ).length,
    [activeProject]
  );

  const updateActiveProject = (updater: (proj: ProcessProject) => ProcessProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProject.id ? updater(p) : p))
    );
  };

  const handleFileSelected = async (file: File) => {
    const doc = await inspectUploadedFile(file);
    const newId = `proj-upload-${Date.now()}`;
    const emptyVars = INITIAL_PFD_T101_PROJECT.variables.map((v) => ({
      ...v,
      value: null,
      source: 'Pendiente' as const,
      sourceRef: `No detectado automáticamente en ${file.name}`,
      updatedAt: '—',
    }));

    const newProject: ProcessProject = {
      id: newId,
      code: `UPL-${String(projects.length + 1).padStart(2, '0')}`,
      name: file.name,
      plant: 'Carga local de usuario',
      description: `Documento original (${doc.fileFormat}) cargado en el navegador.`,
      isDemoModeData: false,
      document: doc,
      variables: emptyVars,
      constraints: INITIAL_PFD_T101_PROJECT.constraints.map((c) => ({
        ...c,
        currentValue: 'Pendiente',
        status: 'Pendiente',
        source: 'Pendiente',
      })),
      opportunities: INITIAL_PFD_T101_PROJECT.opportunities.map((o) => ({
        ...o,
        unlocked: false,
        estimatedImpact: 'Bloqueado (faltan datos)',
        energyDelta: '—',
      })),
      messages: [
        {
          id: `msg-upl-${Date.now()}`,
          role: 'assistant',
          timestamp: nowTime(),
          content: `He cargado tu archivo original **${file.name}** (${doc.fileFormat}, ${doc.fileSizeKb} KB).\n\n${
            doc.previewType === 'binary-meta'
              ? 'Este formato binario requiere el worker backend de parseo (COM/Python). Mientras tanto, puedes pegar capturas con `Imp Pant` + `Ctrl+V` o adjuntar un XML/CSV.'
              : 'Visor listo sobre el documento original sin redibujar ni asumir valores. ¿Qué variables deseas confirmar primero?'
          }`,
          requestedFields: [
            'Flujo másico de alimentación (kg/h)',
            'Temperatura y presión de operación',
            'Costo de vapor / energía eléctrica',
            'Especificación mínima de producto',
          ],
        },
      ],
      paretoSeries: [],
      sensitivitySeries: [],
    };

    setProjects((prev) => [newProject, ...prev]);
    setActiveProjectId(newId);
    setActiveRoute('viewer');
  };

  const handleSelectPreset = (preset: 'pfd' | 'dwsim' | 'empty') => {
    if (preset === 'pfd') {
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === INITIAL_PFD_T101_PROJECT.id);
        return exists
          ? prev.map((p) =>
              p.id === INITIAL_PFD_T101_PROJECT.id ? INITIAL_PFD_T101_PROJECT : p
            )
          : [INITIAL_PFD_T101_PROJECT, ...prev];
      });
      setActiveProjectId(INITIAL_PFD_T101_PROJECT.id);
      setActiveRoute('viewer');
      return;
    }

    if (preset === 'dwsim') {
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === INITIAL_DWSIM_PROJECT.id);
        return exists
          ? prev.map((p) =>
              p.id === INITIAL_DWSIM_PROJECT.id ? INITIAL_DWSIM_PROJECT : p
            )
          : [INITIAL_DWSIM_PROJECT, ...prev];
      });
      setActiveProjectId(INITIAL_DWSIM_PROJECT.id);
      setActiveRoute('viewer');
      return;
    }

    // Empty state dropzone
    const emptyProj: ProcessProject = {
      id: `proj-empty-${Date.now()}`,
      code: 'NUEVO',
      name: 'Nuevo proyecto (Sin archivo)',
      plant: 'Pendiente de carga',
      description: 'Espacio limpio listo para cargar PDF, Aspen HYSYS, Aspen Plus o DWSIM.',
      isDemoModeData: false,
      document: null,
      variables: INITIAL_PFD_T101_PROJECT.variables.map((v) => ({
        ...v,
        value: null,
        source: 'Pendiente',
        sourceRef: 'Sin archivo cargado',
        updatedAt: '—',
      })),
      constraints: [],
      opportunities: [],
      messages: [
        {
          id: `msg-empty-${Date.now()}`,
          role: 'assistant',
          timestamp: nowTime(),
          content:
            'Proyecto limpio creado. Arrastra un archivo (**PDF, .hsc, .bkp, .apw, .dwxmz, .xml, CSV/JSON o imagen**) en el visor principal para iniciar la extracción con trazabilidad.',
        },
      ],
      paretoSeries: [],
      sensitivitySeries: [],
    };
    setProjects((prev) => [emptyProj, ...prev]);
    setActiveProjectId(emptyProj.id);
    setActiveRoute('viewer');
  };

  const handleAddPin = (xPct: number, yPct: number, note: string) => {
    updateActiveProject((proj) => {
      if (!proj.document) return proj;
      const nextNum = proj.document.pins.length + 1;
      return {
        ...proj,
        document: {
          ...proj.document,
          pins: [
            ...proj.document.pins,
            {
              id: `pin-${Date.now()}`,
              xPct,
              yPct,
              label: String(nextNum),
              note,
              kind: 'info',
              createdAt: nowTime(),
            },
          ],
        },
      };
    });
  };

  const handleAttachCapture = (capture: CaptureAttachment) => {
    updateActiveProject((proj) => ({
      ...proj,
      messages: [
        ...proj.messages,
        {
          id: `msg-cap-${Date.now()}`,
          role: 'user',
          timestamp: nowTime(),
          content: '',
          captureAttachment: capture,
        },
        {
          id: `msg-cap-reply-${Date.now() + 1}`,
          role: 'assistant',
          timestamp: nowTime(),
          content:
            capture.pastedVia === 'Demo'
              ? 'Recibí la **captura de ejemplo del Workbook HYSYS**. Detecté una **discrepancia de numeración** entre la tabla (corrientes `4`, `6`, `9`) y el PFD (`3`, `7`, `10`). Revisa los valores extraídos y pulsa **Confirmar y aplicar al balance** para incorporarlos como `Chat/Captura`.'
              : 'Captura recibida y etiquetada como **pendiente de revisión**. Confirma o ajusta los valores visibles en la miniatura arriba antes de que entren al cálculo.',
        },
      ],
    }));
  };

  const handleTriggerExampleCapture = () => {
    handleAttachCapture(createExampleWorkbookCapture());
  };

  const handleConfirmCapture = (
    messageId: string,
    editedFields: ExtractedFieldCandidate[]
  ) => {
    updateActiveProject((proj) => {
      const updatedVars = proj.variables.map((v) => {
        const match = editedFields.find((f) => f.variableId === v.id);
        if (!match) return v;
        const parsed = parseFloat(match.detectedValue.replace(',', '.'));
        if (Number.isNaN(parsed)) return v;
        return {
          ...v,
          value: parsed,
          source: 'Chat/Captura' as const,
          sourceRef: `Captura confirmada (${match.streamOrEquip})`,
          confidence: match.confidence || 1,
          discrepancyNote: match.discrepancyNote,
          updatedAt: nowTime(),
        };
      });

      const appliedCount = editedFields.filter(
        (f) => !Number.isNaN(parseFloat(f.detectedValue.replace(',', '.')))
      ).length;

      const { paretoSeries, sensitivitySeries } = buildVerifiedChartSeries(updatedVars);
      const hasCharts = paretoSeries.length > 0;

      // Update detection boxes linked to newly confirmed variables
      const updatedDoc = proj.document
        ? {
            ...proj.document,
            detections: proj.document.detections.map((d) => {
              const allFilled = d.linkedVarIds.some((vid) => {
                const vr = updatedVars.find((u) => u.id === vid);
                return vr && vr.source === 'Chat/Captura';
              });
              return allFilled ? { ...d, status: 'capture' as const } : d;
            }),
          }
        : null;

      return {
        ...proj,
        document: updatedDoc,
        variables: updatedVars,
        paretoSeries: proj.isDemoModeData ? proj.paretoSeries : paretoSeries,
        sensitivitySeries: proj.isDemoModeData ? proj.sensitivitySeries : sensitivitySeries,
        opportunities: hasCharts
          ? [
              {
                id: 'opp-cap-1',
                title: 'Evaluación paramétrica de relación de reflujo',
                lever: 'Ajuste de R/D alrededor del punto confirmado',
                estimatedImpact: 'Falta costo de vapor LP (UT-LP) para USD/año',
                energyDelta: 'Sensibilidad activa en Dashboard',
                priority: 'Alta',
                requiredVariables: ['RR-101', 'QI-103'],
                unlocked: true,
                rationale:
                  'Se habilitó la curva de sensibilidad base a partir de tu captura confirmada. Aporta UT-LP y Q-C3 para cerrar el ahorro económico.',
              },
              ...proj.opportunities.slice(1),
            ]
          : proj.opportunities,
        messages: [
          ...proj.messages.map((m) =>
            m.id === messageId && m.captureAttachment
              ? {
                  ...m,
                  captureAttachment: {
                    ...m.captureAttachment,
                    reviewStatus: 'confirmed' as const,
                    extractedFields: editedFields,
                  },
                }
              : m
          ),
          {
            id: `msg-conf-${Date.now()}`,
            role: 'assistant',
            timestamp: nowTime(),
            content: `Listo: se incorporaron **${appliedCount} variables** con trazabilidad \`Chat/Captura\`.\n\n${
              hasCharts
                ? 'Las curvas de **Pareto** y **Sensibilidad** ya se habilitaron sobre tu punto operativo confirmado. Aún puedes confirmar `UT-LP` (costo vapor LP) y `Q-C3` (pureza objetivo) para cuantificar el ahorro anual.'
                : 'Aún faltan variables clave (`RR-101`, `QI-103`) para desbloquear las curvas de optimización.'
            }`,
          },
        ],
      };
    });
  };

  const handleRejectCapture = (messageId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      messages: [
        ...proj.messages.map((m) =>
          m.id === messageId && m.captureAttachment
            ? {
                ...m,
                captureAttachment: {
                  ...m.captureAttachment,
                  reviewStatus: 'rejected' as const,
                },
              }
            : m
        ),
        {
          id: `msg-rej-${Date.now()}`,
          role: 'assistant',
          timestamp: nowTime(),
          content: 'Captura descartada. Ningún valor fue modificado ni incorporado al balance.',
        },
      ],
    }));
  };

  const handleSendMessage = (text: string) => {
    const lower = text.toLowerCase();
    const numMatch = text.match(/(\d+(?:[.,]\d+)?)/);
    const parsedNum = numMatch ? parseFloat(numMatch[1].replace(',', '.')) : null;

    // Detect explicit engineer-supplied variables (never silent guessing)
    let matchedVarId: string | null = null;
    if (parsedNum !== null) {
      if (lower.includes('vapor') && (lower.includes('lp') || lower.includes('baja') || lower.includes('costo') || lower.includes('usd'))) {
        matchedVarId = 'v-steam-cost';
      } else if (lower.includes('pureza') || lower.includes('spec') || lower.includes('c3')) {
        matchedVarId = 'v-prod-spec';
      } else if (lower.includes('reflujo') || lower.includes('r/d')) {
        matchedVarId = 'v-reflux-ratio';
      } else if (lower.includes('duty') || lower.includes('rehervidor') || lower.includes('e-103')) {
        matchedVarId = 'v-reb-duty';
      } else if (lower.includes('h2s')) {
        matchedVarId = 'd-h2s-spec';
      }
    }

    updateActiveProject((proj) => {
      let updatedVars = proj.variables;
      let assistantReply =
        'Para garantizar trazabilidad total, no infiero datos ambiguos desde texto libre. Puedes **pegar una captura (`Ctrl+V`)**, editar el campo exacto en **Auditoría Fuentes**, o escribir algo específico como: `costo vapor LP = 24.5 USD/ton` o `pureza C3 = 96.5`.';

      if (matchedVarId && parsedNum !== null) {
        const targetVar = proj.variables.find((v) => v.id === matchedVarId);
        if (targetVar) {
          updatedVars = proj.variables.map((v) =>
            v.id === matchedVarId
              ? {
                  ...v,
                  value: parsedNum,
                  source: 'Chat/Captura',
                  sourceRef: `Reportado por ingeniero en chat: "${text}"`,
                  updatedAt: nowTime(),
                }
              : v
          );
          assistantReply = `Confirmado y registrado en auditoría: **${targetVar.tag} (${targetVar.name}) = ${parsedNum} ${targetVar.unit}** con origen \`Chat/Captura\`.`;
        }
      }

      const charts = proj.isDemoModeData
        ? { paretoSeries: proj.paretoSeries, sensitivitySeries: proj.sensitivitySeries }
        : buildVerifiedChartSeries(updatedVars);

      return {
        ...proj,
        variables: updatedVars,
        paretoSeries: charts.paretoSeries,
        sensitivitySeries: charts.sensitivitySeries,
        messages: [
          ...proj.messages,
          { id: `msg-u-${Date.now()}`, role: 'user', timestamp: nowTime(), content: text },
          { id: `msg-a-${Date.now() + 1}`, role: 'assistant', timestamp: nowTime(), content: assistantReply },
        ],
      };
    });
  };

  const handleUpdateVariableValue = (
    variableId: string,
    newValue: number,
    sourceNote: string
  ) => {
    updateActiveProject((proj) => {
      const updatedVars = proj.variables.map((v) =>
        v.id === variableId
          ? {
              ...v,
              value: newValue,
              source: 'Chat/Captura' as const,
              sourceRef: sourceNote,
              updatedAt: nowTime(),
            }
          : v
      );
      const charts = proj.isDemoModeData
        ? { paretoSeries: proj.paretoSeries, sensitivitySeries: proj.sensitivitySeries }
        : buildVerifiedChartSeries(updatedVars);
      return {
        ...proj,
        variables: updatedVars,
        paretoSeries: charts.paretoSeries,
        sensitivitySeries: charts.sensitivitySeries,
      };
    });
  };

  const handleLoadDemoScenario = () => {
    updateActiveProject((proj) => {
      const withDemo = applyIllustrativeDemoScenario(proj);
      return {
        ...withDemo,
        messages: [
          ...withDemo.messages,
          {
            id: `msg-demo-${Date.now()}`,
            role: 'assistant',
            timestamp: nowTime(),
            content:
              'Se cargó un **caso de ejemplo ilustrativo (Demo / Sin confirmar)** únicamente para demostrar las curvas Pareto, sensibilidad y brecha vs. meta durante la presentación. Ninguno de estos valores sustituye datos reales de planta.',
          },
        ],
      };
    });
  };

  const handleResetDemoData = () => {
    updateActiveProject((proj) => {
      const cleanedVars = proj.variables.map((v) =>
        v.source === 'Demo / Sin confirmar'
          ? { ...v, value: null, source: 'Pendiente' as const, sourceRef: 'Dato de ejemplo descartado', updatedAt: '—' }
          : v
      );
      const charts = buildVerifiedChartSeries(cleanedVars);
      return {
        ...proj,
        isDemoModeData: false,
        variables: cleanedVars,
        constraints: proj.constraints.map((c) =>
          c.source === 'Demo / Sin confirmar'
            ? { ...c, currentValue: 'Pendiente', status: 'Pendiente' as const, source: 'Pendiente' as const }
            : c
        ),
        opportunities: proj.opportunities.map((o) =>
          o.isDemoOnly
            ? { ...o, unlocked: false, estimatedImpact: 'Bloqueado (faltan datos)', energyDelta: '—' }
            : o
        ),
        paretoSeries: charts.paretoSeries,
        sensitivitySeries: charts.sensitivitySeries,
      };
    });
  };

  return (
    <div className="app-shell">
      {/* Persistent banner when presenting commercial demo or illustrative data */}
      {(presentationMode || activeProject.isDemoModeData) && (
        <div className="demo-banner" role="status">
          <div className="demo-banner-left">
            {activeProject.isDemoModeData ? (
              <AlertTriangle size={14} />
            ) : (
              <FlaskConical size={14} />
            )}
            <span>
              {activeProject.isDemoModeData
                ? 'AVISO: Este proyecto contiene valores "Demo / Sin confirmar" cargados solo con fines ilustrativos. No usar para ingeniería ni operación real.'
                : 'MODO PRESENTACIÓN / DEMO ACTIVO — Prototipo frontend para validación comercial. Ningún cálculo se ejecuta con suposiciones ocultas.'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {activeProject.isDemoModeData && (
              <button
                type="button"
                className="demo-banner-action"
                onClick={handleResetDemoData}
              >
                Limpiar datos demo
              </button>
            )}
            {presentationMode && (
              <button
                type="button"
                className="demo-banner-action"
                onClick={() => setPresentationMode(false)}
              >
                Salir de presentación
              </button>
            )}
          </div>
        </div>
      )}

      <TopBar
        projects={projects}
        activeProject={activeProject}
        trace={trace}
        presentationMode={presentationMode}
        onSelectProject={(id) => setActiveProjectId(id)}
        onOpenUpload={() => setUploadModalOpen(true)}
        onTogglePresentation={(enabled) => setPresentationMode(enabled)}
      />

      <div className="app-body">
        <SidebarNav
          activeRoute={activeRoute}
          trace={trace}
          pendingCapturesCount={pendingCapturesCount}
          onNavigate={setActiveRoute}
        />

        <main className="workspace-main">
          {activeRoute === 'viewer' && (
            <div className="workbench-split">
              <DocumentViewer
                project={activeProject}
                trace={trace}
                onFileDropped={handleFileSelected}
                onAddPin={handleAddPin}
                onLoadDemoScenario={handleLoadDemoScenario}
                onOpenChatTab={() => setActiveRoute('chat')}
                onOpenDashboard={() => setActiveRoute('dashboard')}
              />
              <CaptureChatCopilot
                project={activeProject}
                onSendMessage={handleSendMessage}
                onAttachCapture={handleAttachCapture}
                onTriggerExampleCapture={handleTriggerExampleCapture}
                onConfirmCapture={handleConfirmCapture}
                onRejectCapture={handleRejectCapture}
                onLoadDemoScenario={handleLoadDemoScenario}
              />
            </div>
          )}

          {activeRoute === 'dashboard' && (
            <OptimizationCharts
              project={activeProject}
              trace={trace}
              onLoadDemoScenario={handleLoadDemoScenario}
              onResetDemoData={handleResetDemoData}
              onGoToChat={() => setActiveRoute('chat')}
            />
          )}

          {activeRoute === 'audit' && (
            <SourceAuditView
              project={activeProject}
              trace={trace}
              onUpdateVariableValue={handleUpdateVariableValue}
            />
          )}

          {activeRoute === 'chat' && (
            <CaptureChatCopilot
              project={activeProject}
              isFullPage
              onSendMessage={handleSendMessage}
              onAttachCapture={handleAttachCapture}
              onTriggerExampleCapture={handleTriggerExampleCapture}
              onConfirmCapture={handleConfirmCapture}
              onRejectCapture={handleRejectCapture}
              onLoadDemoScenario={handleLoadDemoScenario}
            />
          )}
        </main>
      </div>

      <UploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onFileSelected={handleFileSelected}
        onSelectPreset={handleSelectPreset}
      />
    </div>
  );
}

export default App;
