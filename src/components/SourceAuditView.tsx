import React, { useState } from 'react';
import {
  Search,
  Download,
  Edit3,
  Check,
  X,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import type { DataSourceType, ProcessProject, TraceabilitySummary } from '../types/process';

interface SourceAuditViewProps {
  project: ProcessProject;
  trace: TraceabilitySummary;
  onUpdateVariableValue: (variableId: string, newValue: number, sourceNote: string) => void;
}

export const SourceAuditView: React.FC<SourceAuditViewProps> = ({
  project,
  trace,
  onUpdateVariableValue,
}) => {
  const [filterSource, setFilterSource] = useState<'ALL' | DataSourceType>('ALL');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftVal, setDraftVal] = useState('');

  const filtered = project.variables.filter((v) => {
    const matchesSource = filterSource === 'ALL' || v.source === filterSource;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      v.tag.toLowerCase().includes(q) ||
      v.name.toLowerCase().includes(q) ||
      v.streamOrEquip.toLowerCase().includes(q);
    return matchesSource && matchesQuery;
  });

  const exportAuditJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      projectCode: project.code,
      projectName: project.name,
      document: project.document?.fileName || null,
      traceabilitySummary: trace,
      variables: project.variables,
      constraints: project.constraints,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria_${project.code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const badgeVariant = (source: DataSourceType) => {
    if (source === 'Archivo') return 'verified';
    if (source === 'Chat/Captura') return 'capture';
    if (source === 'Demo / Sin confirmar') return 'demo';
    return 'pending';
  };

  return (
    <div className="view-scroll">
      <div className="view-header">
        <div>
          <h1>Auditoría Técnica de Fuentes</h1>
          <p>
            Registro completo de origen por variable. Permite validar, corregir manualmente o exportar la matriz de trazabilidad.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={exportAuditJson}>
          <Download size={13} />
          Exportar auditoría (.json)
        </button>
      </div>

      {/* Filters Toolbar */}
      <div
        className="panel-card"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {(['ALL', 'Archivo', 'Chat/Captura', 'Demo / Sin confirmar', 'Pendiente'] as const).map(
            (src) => (
              <button
                key={src}
                type="button"
                className={`btn btn-sm ${filterSource === src ? 'btn-primary' : ''}`}
                onClick={() => setFilterSource(src)}
              >
                {src === 'ALL' ? `Todas (${project.variables.length})` : src}
              </button>
            )
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--bg-input)',
            border: '1px solid var(--border-default)',
            borderRadius: 5,
            padding: '4px 9px',
            minWidth: 230,
          }}
        >
          <Search size={13} color="#687588" />
          <input
            type="text"
            placeholder="Filtrar tag, equipo o variable..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 12,
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Ledger Table */}
      <div className="panel-card">
        <div className="panel-card-header">
          <div className="panel-card-title">
            <ShieldCheck size={14} color="#2eb686" />
            Matriz de variables ({filtered.length} mostradas)
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            Las ediciones manuales se registran automáticamente como <strong style={{ color: '#82b5f2' }}>Chat/Captura</strong>
          </span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Nombre</th>
                <th>Corriente / Equipo</th>
                <th>Valor actual</th>
                <th>Fuente</th>
                <th>Referencia / Discrepancia</th>
                <th>Hora</th>
                <th style={{ width: 96 }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => {
                const isEditing = editingId === v.id;
                return (
                  <tr key={v.id} className={v.value === null ? 'row-missing' : ''}>
                    <td className="mono" style={{ fontWeight: 600 }}>{v.tag}</td>
                    <td>
                      {v.name}
                      {v.requiredForOptimization && (
                        <span style={{ color: '#f4be5f', marginLeft: 4 }} title="Obligatoria para optimización">*</span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{v.streamOrEquip}</td>
                    <td>
                      {isEditing ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <input
                            className="inline-input"
                            type="number"
                            step="any"
                            value={draftVal}
                            autoFocus
                            onChange={(e) => setDraftVal(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const parsed = parseFloat(draftVal);
                                if (!Number.isNaN(parsed)) {
                                  onUpdateVariableValue(
                                    v.id,
                                    parsed,
                                    'Ingreso / confirmación manual en Auditoría'
                                  );
                                }
                                setEditingId(null);
                              } else if (e.key === 'Escape') {
                                setEditingId(null);
                              }
                            }}
                          />
                          <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                            {v.unit}
                          </span>
                        </div>
                      ) : v.value === null ? (
                        <span className="missing-value">Pendiente</span>
                      ) : (
                        <span className="mono">
                          {v.value.toLocaleString('es-ES')} {v.unit}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge ${badgeVariant(v.source)}`}>
                        {v.source}
                      </span>
                    </td>
                    <td style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      <div>{v.sourceRef}</div>
                      {v.discrepancyNote && (
                        <div
                          style={{
                            color: '#f4be5f',
                            fontSize: 10.5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            marginTop: 2,
                          }}
                        >
                          <AlertTriangle size={11} />
                          {v.discrepancyNote}
                        </div>
                      )}
                    </td>
                    <td className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {v.updatedAt}
                    </td>
                    <td>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-success btn-icon"
                            title="Guardar"
                            onClick={() => {
                              const parsed = parseFloat(draftVal);
                              if (!Number.isNaN(parsed)) {
                                onUpdateVariableValue(
                                  v.id,
                                  parsed,
                                  'Ingreso / confirmación manual en Auditoría'
                                );
                              }
                              setEditingId(null);
                            }}
                          >
                            <Check size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost btn-icon"
                            title="Cancelar"
                            onClick={() => setEditingId(null)}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            setEditingId(v.id);
                            setDraftVal(v.value !== null ? String(v.value) : '');
                          }}
                        >
                          <Edit3 size={11} />
                          {v.value === null ? 'Aportar' : 'Editar'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
