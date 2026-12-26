import React from 'react';
import {
  FileSearch,
  BarChart3,
  ClipboardCheck,
  MessageSquarePlus,
  ShieldAlert,
} from 'lucide-react';
import type { ActiveRoute, TraceabilitySummary } from '../types/process';

interface SidebarNavProps {
  activeRoute: ActiveRoute;
  trace: TraceabilitySummary;
  pendingCapturesCount: number;
  onNavigate: (route: ActiveRoute) => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeRoute,
  trace,
  pendingCapturesCount,
  onNavigate,
}) => {
  const navItems: Array<{
    id: ActiveRoute;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeWarn?: boolean;
  }> = [
    {
      id: 'viewer',
      label: 'Carga & Visor',
      icon: <FileSearch size={15} className="nav-icon" />,
    },
    {
      id: 'dashboard',
      label: 'Optimización',
      icon: <BarChart3 size={15} className="nav-icon" />,
      badge: trace.optimizationUnlocked ? 'Activo' : 'Bloq.',
      badgeWarn: !trace.optimizationUnlocked,
    },
    {
      id: 'audit',
      label: 'Auditoría Fuentes',
      icon: <ClipboardCheck size={15} className="nav-icon" />,
      badge: trace.pending > 0 ? trace.pending : undefined,
      badgeWarn: trace.pending > 0,
    },
    {
      id: 'chat',
      label: 'Chat de Capturas',
      icon: <MessageSquarePlus size={15} className="nav-icon" />,
      badge: pendingCapturesCount > 0 ? pendingCapturesCount : undefined,
      badgeWarn: pendingCapturesCount > 0,
    },
  ];

  const pctFile = trace.total ? (trace.fromFile / trace.total) * 100 : 0;
  const pctCapture = trace.total ? (trace.fromCapture / trace.total) * 100 : 0;
  const pctDemo = trace.total ? (trace.fromDemo / trace.total) * 100 : 0;

  return (
    <aside className="sidebar-nav" aria-label="Navegación principal">
      <div>
        <div className="nav-section-label">Módulos</div>
        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              type="button"
              className={`nav-item ${activeRoute === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              title={item.label}
            >
              <span className="nav-item-left">
                {item.icon}
                <span className="nav-label-text">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className={`nav-count nav-label-text ${item.badgeWarn ? 'warn' : ''}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-integrity-box">
          <div className="integrity-title">
            <span>Cobertura requerida</span>
            <span className="mono">{trace.completenessPct}%</span>
          </div>
          <div className="integrity-bar" aria-label="Distribución de fuentes de datos">
            <div className="integrity-seg-verified" style={{ width: `${pctFile}%` }} />
            <div className="integrity-seg-capture" style={{ width: `${pctCapture}%` }} />
            <div className="integrity-seg-demo" style={{ width: `${pctDemo}%` }} />
          </div>
          <div className="integrity-legend">
            <div className="integrity-legend-item">
              <span className="integrity-legend-label">
                <span className="dot-sm" style={{ background: 'var(--status-verified)' }} />
                Archivo
              </span>
              <span className="mono">{trace.fromFile}</span>
            </div>
            <div className="integrity-legend-item">
              <span className="integrity-legend-label">
                <span className="dot-sm" style={{ background: 'var(--status-capture)' }} />
                Captura
              </span>
              <span className="mono">{trace.fromCapture}</span>
            </div>
            <div className="integrity-legend-item">
              <span className="integrity-legend-label">
                <span className="dot-sm" style={{ background: 'var(--status-demo)' }} />
                Demo
              </span>
              <span className="mono">{trace.fromDemo}</span>
            </div>
            <div className="integrity-legend-item">
              <span className="integrity-legend-label">
                <span className="dot-sm" style={{ background: 'var(--status-pending)' }} />
                Faltan
              </span>
              <span className="mono">{trace.pending}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="golden-rule-note">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
          <ShieldAlert size={13} color="#38a3d1" />
          <strong>Regla de cero suposiciones</strong>
        </div>
        El sistema trabaja sobre tu archivo original. Ningún flujo, costo o límite se inventa como dato real.
      </div>
    </aside>
  );
};
