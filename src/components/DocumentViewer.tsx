import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  MapPin,
  Upload,
  Lock,
  AlertTriangle,
  CheckCircle2,
  FileCode2,
  X,
  Info,
  ArrowUpRight,
} from 'lucide-react';
import type {
  DocumentDetectionBox,
  ProcessProject,
  TraceabilitySummary,
} from '../types/process';

interface DocumentViewerProps {
  project: ProcessProject;
  trace: TraceabilitySummary;
  onFileDropped: (file: File) => void;
  onAddPin: (xPct: number, yPct: number, note: string) => void;
  onLoadDemoScenario: () => void;
  onOpenChatTab: () => void;
  onOpenDashboard: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  project,
  trace,
  onFileDropped,
  onAddPin,
  onLoadDemoScenario,
  onOpenChatTab,
  onOpenDashboard,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(0.76);
  const [pan, setPan] = useState({ x: 0, y: -14 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const [showDetections, setShowDetections] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [pinMode, setPinMode] = useState(false);
  const [selectedBox, setSelectedBox] = useState<DocumentDetectionBox | null>(null);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [bottomTab, setBottomTab] = useState<'variables' | 'constraints' | 'opportunities'>('variables');

  const doc = project.document;

  const fitToStage = () => {
    const stage = stageRef.current;
    if (!stage) {
      setZoom(0.76);
      setPan({ x: 0, y: -14 });
      return;
    }
    const availW = stage.clientWidth - 36;
    const availH = stage.clientHeight - 58;
    const fitW = availW / 780;
    const fitH = availH / 438;
    const nextZoom = Math.min(1.15, Math.max(0.48, Number(Math.min(fitW, fitH).toFixed(2))));
    setZoom(nextZoom);
    setPan({ x: 0, y: -14 });
  };

  const resetView = () => {
    fitToStage();
  };

  useEffect(() => {
    const id = window.setTimeout(fitToStage, 20);
    window.addEventListener('resize', fitToStage);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', fitToStage);
    };
  }, [doc?.id]);

  const handleWheel = (e: React.WheelEvent) => {
    if (!doc || doc.previewType !== 'image') return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.min(3.2, Math.max(0.45, Number((z * factor).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (pinMode || e.button !== 0 || !doc || doc.previewType !== 'image') return;
    setIsPanning(true);
    panStart.current = { x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: panStart.current.ox + (e.clientX - panStart.current.x),
      y: panStart.current.oy + (e.clientY - panStart.current.y),
    });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleFrameClick = (e: React.MouseEvent) => {
    if (!pinMode || !frameRef.current) return;
    e.stopPropagation();
    const rect = frameRef.current.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    const note = window.prompt(
      'Nota técnica para esta marca sobre el documento original:',
      'Verificar valor / corriente en simulador'
    );
    if (note && note.trim()) {
      onAddPin(xPct, yPct, note.trim());
    }
    setPinMode(false);
  };

  const sourceBadgeClass = (source: string) => {
    if (source === 'Archivo') return 'verified';
    if (source === 'Chat/Captura') return 'capture';
    if (source === 'Demo / Sin confirmar') return 'demo';
    return 'pending';
  };

  const activePin = doc?.pins.find((p) => p.id === selectedPinId) || null;

  return (
    <div className="workbench-center">
      {/* Toolbar */}
      <div className="viewer-toolbar">
        <div className="viewer-doc-meta">
          <span className={`status-badge ${doc ? 'neutral' : 'pending'}`}>
            {doc ? doc.fileFormat : 'Sin archivo'}
          </span>
          <span className="viewer-filename" title={doc?.fileName || 'Ningún archivo cargado'}>
            {doc ? doc.fileName : 'Arrastra un archivo para comenzar'}
          </span>
          {doc?.simulatorMeta.fluidPackage && (
            <span className="status-badge verified" title="Paquete termodinámico leído del archivo">
              {doc.simulatorMeta.fluidPackage}
            </span>
          )}
        </div>

        <div className="viewer-toolbar-group">
          {doc && doc.previewType === 'image' && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-icon"
                onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.15).toFixed(2))))}
                title="Alejar"
              >
                <ZoomOut size={13} />
              </button>
              <span className="mono" style={{ fontSize: 11, width: 42, textAlign: 'center', color: 'var(--text-secondary)' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                className="btn btn-sm btn-icon"
                onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.15).toFixed(2))))}
                title="Acercar"
              >
                <ZoomIn size={13} />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={resetView}
                title="Ajustar a pantalla"
              >
                <Maximize2 size={12} />
                Ajustar
              </button>
              <button
                type="button"
                className={`btn btn-sm ${showDetections ? 'btn-primary' : ''}`}
                onClick={() => setShowDetections((v) => !v)}
                title="Mostrar u ocultar capas detectadas sobre el archivo original"
              >
                <Layers size={12} />
                Capas
              </button>
              <button
                type="button"
                className={`btn btn-sm ${pinMode ? 'btn-warning' : ''}`}
                onClick={() => {
                  setPinMode((v) => !v);
                  setShowPins(true);
                }}
                title="Haz clic sobre el plano para colocar una marca de referencia"
              >
                <MapPin size={12} />
                {pinMode ? 'Haz clic en plano...' : 'Anotar'}
              </button>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept=".pdf,.hsc,.hsz,.bkp,.apw,.apwz,.dwxmz,.dwxml,.xml,.csv,.json,image/*"
            onChange={(e) => {
              if (e.target.files?.[0]) onFileDropped(e.target.files[0]);
            }}
          />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fileInputRef.current?.click()}
            title="Reemplazar o cargar otro documento"
          >
            <Upload size={12} />
            Reemplazar
          </button>
        </div>
      </div>

      {/* Main Canvas / Dropzone */}
      <div
        ref={stageRef}
        className={`viewer-stage ${isPanning ? 'panning' : ''} ${pinMode ? 'annotating' : ''}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.[0]) {
            onFileDropped(e.dataTransfer.files[0]);
          }
        }}
      >
        {!doc ? (
          <div className="dropzone-empty">
            <div className={`dropzone-box ${dragActive ? 'drag-active' : ''}`}>
              <Upload size={32} color="#38a3d1" style={{ marginBottom: 12 }} />
              <h2 style={{ margin: '0 0 6px', fontSize: 16 }}>
                Sube tu archivo de proceso o simulación
              </h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 12.5 }}>
                Trabajamos directamente sobre tu documento original (visor con zoom, pan, capas y marcas).
                Nunca redibujamos ni inventamos variables de tu simulador.
              </p>
              <div style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} />
                  Seleccionar archivo
                </button>
              </div>
              <div className="format-chips">
                <span className="format-chip">PDF</span>
                <span className="format-chip">.hsc / .xml (Aspen HYSYS)</span>
                <span className="format-chip">.bkp / .apw (Aspen Plus)</span>
                <span className="format-chip">.dwxmz / .xml (DWSIM)</span>
                <span className="format-chip">CSV / JSON</span>
                <span className="format-chip">PNG / JPG</span>
              </div>
            </div>
          </div>
        ) : doc.previewType === 'image' && doc.previewUrl ? (
          <>
            <div
              className="viewer-transform-layer"
              style={{
                transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
              }}
            >
              <div ref={frameRef} className="viewer-doc-frame" onClick={handleFrameClick}>
                <img src={doc.previewUrl} alt={`Documento original: ${doc.fileName}`} draggable={false} />

                {/* Detection Bounding Boxes */}
                {showDetections &&
                  doc.detections.map((box) => (
                    <div
                      key={box.id}
                      className={`detection-box ${box.status} ${selectedBox?.id === box.id ? 'selected' : ''}`}
                      style={{
                        left: `${box.xPct}%`,
                        top: `${box.yPct}%`,
                        width: `${box.wPct}%`,
                        height: `${box.hPct}%`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBox(box);
                        setSelectedPinId(null);
                      }}
                    >
                      <span className="detection-tag">{box.label}</span>
                    </div>
                  ))}

                {/* User / System Annotation Pins */}
                {showPins &&
                  doc.pins.map((pin) => (
                    <button
                      key={pin.id}
                      type="button"
                      className={`annotation-pin ${pin.kind}`}
                      style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPinId(pin.id);
                        setSelectedBox(null);
                      }}
                      title={pin.note}
                    >
                      <span>{pin.label}</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Selected Equipment / Pin Floating Inspector */}
            {(selectedBox || activePin) && (
              <div className="viewer-inspector-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: 12 }}>
                    {selectedBox ? `${selectedBox.label} · ${selectedBox.equipmentType}` : `Marca #${activePin?.label}`}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    style={{ width: 22, height: 22 }}
                    onClick={() => {
                      setSelectedBox(null);
                      setSelectedPinId(null);
                    }}
                  >
                    <X size={13} />
                  </button>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 11.5, color: 'var(--text-secondary)' }}>
                  {selectedBox ? selectedBox.note : activePin?.note}
                </p>
                {selectedBox && selectedBox.linkedVarIds.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 8 }}>
                    {selectedBox.linkedVarIds.map((vid) => {
                      const v = project.variables.find((item) => item.id === vid);
                      if (!v) return null;
                      return (
                        <div
                          key={v.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '4px 6px',
                            background: 'var(--bg-app)',
                            borderRadius: 4,
                            fontSize: 11,
                          }}
                        >
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>{v.tag}</span>
                          <span className={v.value === null ? 'missing-value' : 'mono'}>
                            {v.value === null ? 'Pendiente' : `${v.value} ${v.unit}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <button type="button" className="btn btn-sm btn-primary" style={{ width: '100%' }} onClick={onOpenChatTab}>
                  Completar dato en chat (Ctrl+V)
                </button>
              </div>
            )}

            {/* Bottom HUD */}
            <div className="viewer-hud-bottom">
              <div className="viewer-hud-pill">
                <Info size={12} color="#38a3d1" />
                <span>Original preservado · Arrastra / rueda para zoom</span>
              </div>
              <div className="viewer-hud-pill mono">
                <span style={{ color: 'var(--status-verified)' }}>● OK</span>
                <span style={{ color: 'var(--status-pending)' }}>● Falta</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '1px 5px', fontSize: 10.5 }}
                  onClick={() => setShowPins((v) => !v)}
                >
                  {showPins ? 'Ocultar' : 'Ver'} pines ({doc.pins.length})
                </button>
              </div>
            </div>
          </>
        ) : doc.previewType === 'pdf' && doc.previewUrl ? (
          <iframe
            src={doc.previewUrl}
            title={doc.fileName}
            style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }}
          />
        ) : (
          <div className="xml-viewer-pane">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
                paddingBottom: 10,
                borderBottom: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileCode2 size={16} color="#38a3d1" />
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Inspección de archivo original ({doc.fileFormat})
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="status-badge neutral">
                  Unidades: {doc.simulatorMeta.unitSet || 'Pendiente'}
                </span>
                <span className="status-badge neutral">
                  Solver: {doc.simulatorMeta.solverStatus || 'Sin confirmar'}
                </span>
              </div>
            </div>
            <pre>{doc.rawTextPreview}</pre>
          </div>
        )}
      </div>

      {/* Bottom Inspection Tabs */}
      <div className="viewer-bottom-panel">
        <div className="tabs-bar">
          <div className="tabs-list" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={bottomTab === 'variables'}
              className={`tab-btn ${bottomTab === 'variables' ? 'active' : ''}`}
              onClick={() => setBottomTab('variables')}
            >
              Variables detectadas
              <span className="nav-count">{project.variables.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={bottomTab === 'constraints'}
              className={`tab-btn ${bottomTab === 'constraints' ? 'active' : ''}`}
              onClick={() => setBottomTab('constraints')}
            >
              Restricciones y límites
              <span className="nav-count">{project.constraints.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={bottomTab === 'opportunities'}
              className={`tab-btn ${bottomTab === 'opportunities' ? 'active' : ''}`}
              onClick={() => setBottomTab('opportunities')}
            >
              Oportunidades
              <span className={`nav-count ${!trace.optimizationUnlocked ? 'warn' : ''}`}>
                {trace.optimizationUnlocked ? project.opportunities.length : 'Bloq.'}
              </span>
            </button>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenDashboard}>
            Ver gráficos
            <ArrowUpRight size={12} />
          </button>
        </div>

        <div className="tab-panel-body">
          {bottomTab === 'variables' && (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tag</th>
                    <th>Variable</th>
                    <th>Corriente / Equipo</th>
                    <th>Valor</th>
                    <th>Fuente</th>
                  </tr>
                </thead>
                <tbody>
                  {project.variables.map((v) => (
                    <tr key={v.id} className={v.value === null ? 'row-missing' : ''}>
                      <td className="mono" style={{ fontWeight: 600 }}>{v.tag}</td>
                      <td>
                        {v.name}
                        {v.requiredForOptimization && (
                          <span style={{ color: '#f4be5f', marginLeft: 4 }} title="Requerida para optimización">*</span>
                        )}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{v.streamOrEquip}</td>
                      <td>
                        {v.value === null ? (
                          <span className="missing-value">Dato faltante</span>
                        ) : (
                          <span className="mono">
                            {v.value.toLocaleString('es-ES')} {v.unit}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${sourceBadgeClass(v.source)}`}>
                          {v.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {bottomTab === 'constraints' && (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Parámetro</th>
                    <th>Mín</th>
                    <th>Máx</th>
                    <th>Actual</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {project.constraints.map((c) => (
                    <tr key={c.id} className={c.status === 'Pendiente' ? 'row-missing' : ''}>
                      <td className="mono" style={{ fontWeight: 600 }}>{c.equipment}</td>
                      <td>{c.parameter}</td>
                      <td className="mono" style={{ color: 'var(--text-secondary)' }}>{c.minLimit}</td>
                      <td className="mono" style={{ color: 'var(--text-secondary)' }}>{c.maxLimit}</td>
                      <td className={c.currentValue === 'Pendiente' ? 'missing-value' : 'mono'}>
                        {c.currentValue}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            c.status === 'En rango'
                              ? 'verified'
                              : c.status === 'Cerca del límite'
                              ? 'demo'
                              : c.status === 'Excedido'
                              ? 'danger'
                              : 'pending'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {bottomTab === 'opportunities' && (
            <>
              {!trace.optimizationUnlocked ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '14px 16px',
                    background: 'rgba(229, 154, 36, 0.06)',
                    border: '1px dashed var(--status-pending-border)',
                    borderRadius: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Lock size={18} color="#f4be5f" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                        Recomendaciones bloqueadas por falta de base de datos
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                        Solo tienes {trace.requiredPresent} de {trace.requiredTotal} variables requeridas confirmadas.
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-sm" onClick={onOpenChatTab}>
                      Pegar captura (Ctrl+V)
                    </button>
                    <button type="button" className="btn btn-sm btn-warning" onClick={onLoadDemoScenario}>
                      Cargar caso de ejemplo (no verificado)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="opp-grid">
                  {project.opportunities.map((opp) => (
                    <div key={opp.id} className="opp-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: 12 }}>{opp.title}</span>
                        <span className={`status-badge ${opp.isDemoOnly ? 'demo' : 'verified'}`}>
                          {opp.isDemoOnly ? (
                            <>
                              <AlertTriangle size={11} /> Ilustrativo
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={11} /> Base real
                            </>
                          )}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{opp.lever}</div>
                      <div style={{ display: 'flex', gap: 10, marginTop: 2 }} className="mono">
                        <span style={{ fontSize: 11.5, color: 'var(--status-verified)' }}>{opp.energyDelta}</span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-primary)' }}>{opp.estimatedImpact}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
