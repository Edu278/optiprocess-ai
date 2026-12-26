import React from 'react';
import {
  Upload,
  Presentation,
  ShieldCheck,
  AlertTriangle,
  FlaskConical,
  Layers,
  FolderOpen,
} from 'lucide-react';
import type { ProcessProject, TraceabilitySummary } from '../types/process';

interface TopBarProps {
  projects: ProcessProject[];
  activeProject: ProcessProject;
  trace: TraceabilitySummary;
  presentationMode: boolean;
  onSelectProject: (projectId: string) => void;
  onOpenUpload: () => void;
  onTogglePresentation: (enabled: boolean) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  projects,
  activeProject,
  trace,
  presentationMode,
  onSelectProject,
  onOpenUpload,
  onTogglePresentation,
}) => {
  const renderTraceIcon = () => {
    if (trace.badgeVariant === 'verified') return <ShieldCheck size={13} />;
    if (trace.badgeVariant === 'demo') return <FlaskConical size={13} />;
    if (trace.badgeVariant === 'pending') return <AlertTriangle size={13} />;
    return <Layers size={13} />;
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand" title="OptiProcess AI — Consola de Ingeniería de Procesos">
          <div className="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="3" width="6" height="18" rx="3" stroke="currentColor" strokeWidth="1.9" />
              <path d="M10 8H16C18.2 8 20 9.8 20 12V12C20 14.2 18.2 16 16 16H10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="15" cy="12" r="1.75" fill="currentColor" />
            </svg>
          </div>
          <div className="brand-text">
            <div className="brand-name">
              OptiProcess <span>AI</span>
            </div>
            <div className="brand-sub">ProcessLens · v0.9</div>
          </div>
        </div>

        <div className="project-selector">
          <FolderOpen size={13} color="#687588" />
          <select
            id="project-selector"
            aria-label="Seleccionar proyecto"
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} · {p.name}
              </option>
            ))}
          </select>
        </div>

        <span
          id="traceability-status-badge"
          className={`status-badge ${trace.badgeVariant}`}
          title={`Variables requeridas confirmadas: ${trace.requiredPresent} de ${trace.requiredTotal}`}
        >
          {renderTraceIcon()}
          <span>{trace.stateLabel}</span>
          <span style={{ opacity: 0.7 }}>
            ({trace.requiredPresent}/{trace.requiredTotal})
          </span>
        </span>
      </div>

      <div className="topbar-right">
        <div className="mode-toggle" role="group" aria-label="Modo de visualización">
          <button
            id="mode-ops-btn"
            type="button"
            className={!presentationMode ? 'active' : ''}
            onClick={() => onTogglePresentation(false)}
          >
            <ShieldCheck size={12} />
            Ingeniería
          </button>
          <button
            id="mode-demo-btn"
            type="button"
            className={presentationMode ? 'active' : ''}
            onClick={() => onTogglePresentation(true)}
            title="Activa el modo de exposición comercial con indicadores visibles de datos ilustrativos"
          >
            <Presentation size={12} />
            Presentación / Demo
          </button>
        </div>

        <button
          id="btn-upload-topbar"
          type="button"
          className="btn btn-primary"
          onClick={onOpenUpload}
        >
          <Upload size={13} />
          <span>Cargar archivo / simulación</span>
        </button>
      </div>
    </header>
  );
};
