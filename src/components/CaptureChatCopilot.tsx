import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  ImagePlus,
  ClipboardPaste,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FlaskConical,
  Sparkles,
  Bot,
} from 'lucide-react';
import type {
  CaptureAttachment,
  ExtractedFieldCandidate,
  ProcessProject,
} from '../types/process';

interface CaptureChatCopilotProps {
  project: ProcessProject;
  isFullPage?: boolean;
  onSendMessage: (text: string) => void;
  onAttachCapture: (capture: CaptureAttachment) => void;
  onTriggerExampleCapture: () => void;
  onConfirmCapture: (messageId: string, editedFields: ExtractedFieldCandidate[]) => void;
  onRejectCapture: (messageId: string) => void;
  onLoadDemoScenario: () => void;
}

export const CaptureChatCopilot: React.FC<CaptureChatCopilotProps> = ({
  project,
  isFullPage = false,
  onSendMessage,
  onAttachCapture,
  onTriggerExampleCapture,
  onConfirmCapture,
  onRejectCapture,
  onLoadDemoScenario,
}) => {
  const [inputText, setInputText] = useState('');
  const [pasteFlash, setPasteFlash] = useState(false);
  const [fieldDrafts, setFieldDrafts] = useState<Record<string, ExtractedFieldCandidate[]>>({});
  const imageInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const missingRequired = project.variables.filter(
    (v) => v.requiredForOptimization && (v.value === null || v.source === 'Pendiente')
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [project.messages.length]);

  const buildGenericCapture = (
    fileName: string,
    imageUrl: string,
    pastedVia: 'Ctrl+V' | 'Adjunto'
  ): CaptureAttachment => {
    // Zero-assumption rule: when an arbitrary screenshot is pasted on frontend-only prototype,
    // do NOT fabricate fake numbers as if OCR succeeded. Provide blank editable slots for key missing fields.
    const candidatesSource =
      missingRequired.length > 0 ? missingRequired.slice(0, 4) : project.variables.slice(0, 4);

    return {
      id: `cap-${Date.now()}`,
      fileName,
      imageUrl,
      pastedVia,
      capturedAt: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      reviewStatus: 'pending_review',
      rawOcrNote:
        'Captura recibida en el navegador. En este prototipo frontend el OCR backend no está conectado: ingresa o confirma manualmente los valores visibles en la miniatura antes de incorporarlos al cálculo.',
      extractedFields: candidatesSource.map((v) => ({
        id: `ef-${v.id}-${Date.now()}`,
        variableId: v.id,
        label: v.name,
        streamOrEquip: v.streamOrEquip,
        detectedValue: v.value !== null ? String(v.value) : '',
        unit: v.unit,
        confidence: 0,
      })),
    };
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file) continue;
        const url = URL.createObjectURL(file);
        const timestamp = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
        const capture = buildGenericCapture(`Captura_ImpPant_${timestamp}.png`, url, 'Ctrl+V');
        setPasteFlash(true);
        window.setTimeout(() => setPasteFlash(false), 650);
        onAttachCapture(capture);
        return;
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const capture = buildGenericCapture(file.name, url, 'Adjunto');
    onAttachCapture(capture);
    e.target.value = '';
  };

  const getDraftFields = (msgId: string, original: ExtractedFieldCandidate[]) =>
    fieldDrafts[msgId] || original;

  const updateDraftField = (
    msgId: string,
    original: ExtractedFieldCandidate[],
    fieldId: string,
    newVal: string
  ) => {
    const current = getDraftFields(msgId, original);
    setFieldDrafts((prev) => ({
      ...prev,
      [msgId]: current.map((f) => (f.id === fieldId ? { ...f, detectedValue: newVal } : f)),
    }));
  };

  const submitText = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputText('');
  };

  const renderMarkdownLite = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/g);
    return parts.map((part, idx) => {
      if (part === '\n') return <br key={idx} />;
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="mono"
            style={{
              background: 'var(--bg-app)',
              border: '1px solid var(--border-default)',
              borderRadius: 3,
              padding: '1px 4px',
              fontSize: '0.9em',
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const chatBody = (
    <div className="chat-panel" onPaste={handlePaste}>
      <div className="chat-header">
        <div className="chat-title-group">
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 5,
              background: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--accent)',
            }}
          >
            <Bot size={15} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 12.5 }}>Copiloto de Datos y Capturas</div>
            <div className="chat-subtitle">Pega con Ctrl+V tras Imp Pant o adjunta tablas</div>
          </div>
        </div>

        <button
          id="btn-quick-demo-scenario"
          type="button"
          className="btn btn-sm btn-warning"
          onClick={onLoadDemoScenario}
          title="Rellena variables faltantes únicamente con valores ilustrativos etiquetados como Demo / Sin confirmar"
        >
          <FlaskConical size={12} />
          Ejemplo (no verif.)
        </button>
      </div>

      {/* Explicit missing fields strip */}
      <div className="chat-missing-strip">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#f4be5f', fontWeight: 600 }}>
            <AlertTriangle size={12} />
            {missingRequired.length > 0
              ? `Faltan ${missingRequired.length} datos clave para optimizar`
              : 'Todas las variables requeridas están cubiertas'}
          </span>
        </div>
        {missingRequired.length > 0 && (
          <div className="chat-missing-chips">
            {missingRequired.slice(0, 6).map((v) => (
              <span key={v.id} className="missing-chip">
                {v.tag} ({v.unit})
              </span>
            ))}
            {missingRequired.length > 6 && (
              <span className="missing-chip">+{missingRequired.length - 6} más</span>
            )}
          </div>
        )}
      </div>

      {/* Messages Stream */}
      <div className="chat-messages">
        {project.messages.map((msg) => {
          const cap = msg.captureAttachment;
          const draftFields = cap ? getDraftFields(msg.id, cap.extractedFields) : [];

          return (
            <div key={msg.id} className={`chat-msg ${msg.role}`}>
              <div className="chat-msg-meta">
                <span>{msg.role === 'assistant' ? 'OptiProcess AI' : 'Ingeniero'}</span>
                <span>·</span>
                <span>{msg.timestamp}</span>
              </div>

              {msg.content && (
                <div className="chat-bubble">
                  {renderMarkdownLite(msg.content)}
                  {msg.requestedFields && msg.requestedFields.length > 0 && (
                    <ul style={{ margin: '8px 0 0', paddingLeft: 16, color: 'var(--text-secondary)', fontSize: 11.5 }}>
                      {msg.requestedFields.map((rf, i) => (
                        <li key={i} style={{ marginBottom: 2 }}>
                          {rf}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Pasted / Attached Screenshot Review Card */}
              {cap && (
                <div className="capture-card">
                  <div className="capture-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                      <ClipboardPaste size={13} color="#4b8fe2" />
                      <span
                        className="mono"
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {cap.fileName}
                      </span>
                    </div>
                    <span
                      className={`status-badge ${
                        cap.reviewStatus === 'confirmed'
                          ? 'verified'
                          : cap.reviewStatus === 'rejected'
                          ? 'danger'
                          : 'pending'
                      }`}
                    >
                      {cap.reviewStatus === 'confirmed'
                        ? 'Confirmada'
                        : cap.reviewStatus === 'rejected'
                        ? 'Descartada'
                        : 'Captura pendiente de revisión'}
                    </span>
                  </div>

                  <div className="capture-thumb-wrap">
                    <img src={cap.imageUrl} alt={`Captura adjunta: ${cap.fileName}`} />
                  </div>

                  <div
                    style={{
                      padding: '8px 11px',
                      fontSize: 11,
                      color: 'var(--text-secondary)',
                      borderBottom: '1px solid var(--border-subtle)',
                      background:
                        cap.pastedVia === 'Demo'
                          ? 'rgba(201, 138, 58, 0.08)'
                          : 'rgba(56, 163, 209, 0.05)',
                    }}
                  >
                    <strong style={{ color: 'var(--text-primary)' }}>
                      Origen: {cap.pastedVia}
                    </strong>{' '}
                    — {cap.rawOcrNote}
                  </div>

                  <div className="capture-fields-list">
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.3fr 90px 58px',
                        gap: 6,
                        fontSize: 10,
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                      }}
                    >
                      <span>Campo / Corriente</span>
                      <span>Valor</span>
                      <span>Unidad</span>
                    </div>
                    {draftFields.map((f) => (
                      <div key={f.id}>
                        <div className="capture-field-row">
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 500, fontSize: 11.5 }}>{f.label}</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                              {f.streamOrEquip}
                              {f.confidence > 0 && ` · OCR ${Math.round(f.confidence * 100)}%`}
                            </div>
                          </div>
                          <input
                            type="text"
                            value={f.detectedValue}
                            placeholder="Vacío"
                            disabled={cap.reviewStatus !== 'pending_review'}
                            onChange={(e) =>
                              updateDraftField(msg.id, cap.extractedFields, f.id, e.target.value)
                            }
                          />
                          <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>
                            {f.unit}
                          </span>
                        </div>
                        {f.discrepancyNote && (
                          <div
                            style={{
                              fontSize: 10,
                              color: '#f4be5f',
                              marginTop: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <AlertTriangle size={10} />
                            {f.discrepancyNote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {cap.reviewStatus === 'pending_review' && (
                    <div className="capture-card-footer">
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => onRejectCapture(msg.id)}
                      >
                        <XCircle size={13} />
                        Descartar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        onClick={() => onConfirmCapture(msg.id, draftFields)}
                      >
                        <CheckCircle2 size={13} />
                        Confirmar y aplicar al balance
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div ref={scrollEndRef} />
      </div>

      {/* Composer with real Ctrl+V support */}
      <div className={`chat-composer ${pasteFlash ? 'paste-flash' : ''}`}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            id="btn-paste-example-capture"
            type="button"
            className="btn btn-sm"
            onClick={onTriggerExampleCapture}
            title="Simula pegar una captura de Aspen HYSYS Workbook con Imp Pant + Ctrl+V para validar el flujo de revisión"
          >
            <Sparkles size={12} color="#38a3d1" />
            Probar captura de ejemplo (HYSYS Workbook)
          </button>
        </div>

        <textarea
          id="chat-composer-input"
          className="composer-textarea"
          placeholder="Escribe un dato (ej. costo vapor LP = 24.5 USD/ton) o presiona Ctrl+V aquí para pegar un pantallazo (Imp Pant)..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submitText();
            }
          }}
        />

        <div className="composer-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageFileChange}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => imageInputRef.current?.click()}
              title="Adjuntar captura de pantalla o tabla"
            >
              <ImagePlus size={13} />
              Adjuntar imagen
            </button>
            <span className="composer-hint">
              <span className="kbd">Imp Pant</span> → <span className="kbd">Ctrl+V</span>
            </span>
          </div>

          <button
            id="btn-send-chat"
            type="button"
            className="btn btn-sm btn-primary"
            disabled={!inputText.trim()}
            onClick={submitText}
          >
            <Send size={12} />
            Enviar
          </button>
        </div>
      </div>
    </div>
  );

  if (!isFullPage) return chatBody;

  return (
    <div className="chat-full-layout">
      {chatBody}
      <aside className="chat-context-sidebar">
        <div>
          <h3 style={{ margin: '0 0 4px', fontSize: 13.5 }}>Protocolo de Capturas</h3>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
            Ningún dato leído de una imagen entra a los gráficos sin tu confirmación humana.
          </p>
        </div>

        <div className="panel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Cómo usar con Aspen / DWSIM
          </div>
          <ol style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Abre el Workbook o tabla de corrientes en tu simulador.</li>
            <li>Presiona <span className="kbd">Imp Pant</span> o <span className="kbd">Win+Shift+S</span>.</li>
            <li>Haz clic en el cuadro de texto del chat y pulsa <span className="kbd">Ctrl+V</span>.</li>
            <li>Revisa valores, unidades y discrepancias de etiquetas.</li>
            <li>Pulsa <strong>Confirmar y aplicar al balance</strong>.</li>
          </ol>
        </div>

        <div className="panel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Variables requeridas pendientes ({missingRequired.length})
          </div>
          {missingRequired.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--status-verified)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={14} /> Base completa para análisis.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {missingRequired.map((v) => (
                <div
                  key={v.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 8px',
                    borderRadius: 4,
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 11.5,
                  }}
                >
                  <div>
                    <div className="mono" style={{ fontWeight: 600 }}>{v.tag}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{v.name}</div>
                  </div>
                  <span className="mono" style={{ fontSize: 10.5, color: '#f4be5f' }}>{v.unit}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
