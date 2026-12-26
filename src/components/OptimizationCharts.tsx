import React from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ZAxis,
  Cell,
  ComposedChart,
  Line,
  BarChart,
  Bar,
  ReferenceLine,
} from 'recharts';
import {
  Lock,
  FlaskConical,
  MessageSquarePlus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { ProcessProject, TraceabilitySummary } from '../types/process';

interface OptimizationChartsProps {
  project: ProcessProject;
  trace: TraceabilitySummary;
  onLoadDemoScenario: () => void;
  onResetDemoData: () => void;
  onGoToChat: () => void;
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0f131a',
  border: '1px solid #37455c',
  borderRadius: '6px',
  fontSize: '11.5px',
  color: '#e8edf4',
  fontFamily: 'JetBrains Mono, monospace',
};

export const OptimizationCharts: React.FC<OptimizationChartsProps> = ({
  project,
  trace,
  onLoadDemoScenario,
  onResetDemoData,
  onGoToChat,
}) => {
  const rebDuty = project.variables.find((v) => v.id === 'v-reb-duty' || v.id === 'd-regen-duty');
  const reflux = project.variables.find((v) => v.id === 'v-reflux-ratio');
  const steamCost = project.variables.find((v) => v.id === 'v-steam-cost' || v.id === 'd-steam-mp');
  const feedFlow = project.variables.find((v) => v.id === 'v-feed-flow' || v.id === 'd-gas-flow');

  const hasChartPoints = project.paretoSeries.length > 0 && project.sensitivitySeries.length > 0;
  const isDemo = project.isDemoModeData;

  const estimatedAnnualSteamCost =
    rebDuty?.value && steamCost?.value
      ? Math.round((rebDuty.value * 1.62) * steamCost.value * 8400) // ~1.62 t/h steam per MW LP, 8400 h/yr
      : null;

  const gapData = project.variables
    .filter((v) => v.targetValue !== undefined && v.targetValue !== null)
    .map((v) => {
      const target = v.targetValue || 1;
      const reportedPct = v.value !== null ? Math.round((v.value / target) * 100) : 0;
      return {
        tag: v.tag,
        name: v.name,
        reportadoPct: v.value !== null ? reportedPct : null,
        metaPct: 100,
        pendiente: v.value === null ? 100 : 0,
        rawValue: v.value !== null ? `${v.value} ${v.unit}` : 'Pendiente',
        rawTarget: `${target} ${v.unit}`,
        source: v.source,
      };
    });

  const sourceClass = (s: string) => {
    if (s === 'Archivo') return 'verified';
    if (s === 'Chat/Captura') return 'capture';
    if (s === 'Demo / Sin confirmar') return 'demo';
    return 'pending';
  };

  return (
    <div className="view-scroll">
      <div className="view-header">
        <div>
          <h1>Dashboard de Optimización y KPIs</h1>
          <p>
            {isDemo
              ? 'Mostrando escenario ilustrativo (Demo / Sin confirmar). No usar para decisiones operativas reales.'
              : trace.optimizationUnlocked
              ? 'Análisis parametrizado sobre variables confirmadas desde archivo y/o capturas.'
              : 'Métricas y curvas atenuadas explícitamente hasta confirmar las variables requeridas.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isDemo ? (
            <button type="button" className="btn" onClick={onResetDemoData}>
              Limpiar datos de ejemplo
            </button>
          ) : (
            <button
              id="btn-load-demo-dashboard"
              type="button"
              className="btn btn-warning"
              onClick={onLoadDemoScenario}
            >
              <FlaskConical size={13} />
              Cargar caso de ejemplo (no verificado)
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onGoToChat}>
            <MessageSquarePlus size={13} />
            Aportar datos / Captura (Ctrl+V)
          </button>
        </div>
      </div>

      {/* KPI Strip with Explicit Locked States */}
      <div className="kpi-grid">
        <div className={`kpi-card ${!feedFlow?.value ? 'locked' : ''}`}>
          <div className="kpi-label">
            <span>Flujo de alimentación</span>
            <span className={`status-badge ${sourceClass(feedFlow?.source || 'Pendiente')}`}>
              {feedFlow?.source || 'Pendiente'}
            </span>
          </div>
          {feedFlow?.value !== null && feedFlow?.value !== undefined ? (
            <div className="kpi-value">
              {feedFlow.value.toLocaleString('es-ES')} <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{feedFlow.unit}</span>
            </div>
          ) : (
            <div className="kpi-value muted">Dato faltante</div>
          )}
          <div className="kpi-foot">
            <span>{feedFlow?.streamOrEquip || 'Sin fuente'}</span>
            <span className="mono">{feedFlow?.tag}</span>
          </div>
        </div>

        <div className={`kpi-card ${!rebDuty?.value ? 'locked' : ''}`}>
          <div className="kpi-label">
            <span>Carga térmica principal</span>
            <span className={`status-badge ${sourceClass(rebDuty?.source || 'Pendiente')}`}>
              {rebDuty?.source || 'Pendiente'}
            </span>
          </div>
          {rebDuty?.value !== null && rebDuty?.value !== undefined ? (
            <div className="kpi-value">
              {rebDuty.value.toFixed(2)} <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rebDuty.unit}</span>
            </div>
          ) : (
            <div className="kpi-value muted">Pendiente de confirmación</div>
          )}
          <div className="kpi-foot">
            <span>{rebDuty?.streamOrEquip || 'Rehervidor / Regenerador'}</span>
            <span className="mono">{rebDuty?.tag}</span>
          </div>
        </div>

        <div className={`kpi-card ${!reflux?.value ? 'locked' : ''}`}>
          <div className="kpi-label">
            <span>Relación de reflujo (R/D)</span>
            <span className={`status-badge ${sourceClass(reflux?.source || 'Pendiente')}`}>
              {reflux?.source || 'Pendiente'}
            </span>
          </div>
          {reflux?.value !== null && reflux?.value !== undefined ? (
            <div className="kpi-value">
              {reflux.value.toFixed(2)} <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>mol/mol</span>
            </div>
          ) : (
            <div className="kpi-value muted">Dato faltante</div>
          )}
          <div className="kpi-foot">
            <span>Meta ilustrativa: {reflux?.targetValue ?? '—'}</span>
            <span className="mono">{reflux?.tag || 'N/A'}</span>
          </div>
        </div>

        <div className={`kpi-card ${estimatedAnnualSteamCost === null ? 'locked' : ''}`}>
          <div className="kpi-label">
            <span>Gasto energético estimado</span>
            <span className={`status-badge ${estimatedAnnualSteamCost === null ? 'pending' : isDemo ? 'demo' : 'capture'}`}>
              {estimatedAnnualSteamCost === null ? 'Bloqueado' : isDemo ? 'Demo' : 'Calculado'}
            </span>
          </div>
          {estimatedAnnualSteamCost !== null ? (
            <div className="kpi-value">
              USD {(estimatedAnnualSteamCost / 1000).toFixed(0)}k
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}> / año</span>
            </div>
          ) : (
            <div className="kpi-value muted">Requiere duty + tarifa</div>
          )}
          <div className="kpi-foot">
            <span>Base 8,400 h/año</span>
            <span className="mono">{steamCost?.value ? `${steamCost.value} ${steamCost.unit}` : 'UT pendiente'}</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* 1. Pareto / Trade-off Chart */}
        <div className="chart-card">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Frontera Pareto / Trade-off Energético</div>
              <div className="chart-card-sub">
                Consumo térmico (MW) vs. recuperación / pureza C3 (%) por escenario
              </div>
            </div>
            <span className={`status-badge ${hasChartPoints ? (isDemo ? 'demo' : 'capture') : 'pending'}`}>
              {hasChartPoints ? (isDemo ? 'Demo / Sin confirmar' : 'Barrido sobre base') : 'Bloqueado'}
            </span>
          </div>

          <div className="chart-body">
            {hasChartPoints ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 16, right: 20, bottom: 14, left: 6 }}>
                  <CartesianGrid stroke="#202836" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="energyMW"
                    name="Consumo"
                    stroke="#687588"
                    fontSize={11}
                    domain={[
                      (dataMin: number) => Math.floor((dataMin - 0.2) * 10) / 10,
                      (dataMax: number) => Math.ceil((dataMax + 0.2) * 10) / 10,
                    ]}
                    tickFormatter={(v) => `${Number(v).toFixed(1)} MW`}
                  />
                  <YAxis
                    type="number"
                    dataKey="recoveryPct"
                    name="Recuperación"
                    stroke="#687588"
                    fontSize={11}
                    width={52}
                    domain={[
                      (dataMin: number) => Math.floor((dataMin - 0.5) * 2) / 2,
                      (dataMax: number) => Math.ceil((dataMax + 0.5) * 2) / 2,
                    ]}
                    tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                  />
                  <ZAxis range={[95, 145]} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    cursor={{ strokeDasharray: '3 3', stroke: '#4b5563' }}
                    formatter={(val, name) => [String(val), String(name)]}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.scenario || ''
                    }
                  />
                  <ReferenceLine
                    y={96.5}
                    stroke="#e59a24"
                    strokeDasharray="4 4"
                    label={{ value: 'Spec 96.5%', fill: '#f4be5f', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Scatter name="Escenarios" data={project.paretoSeries} isAnimationActive={false}>
                    {project.paretoSeries.map((pt, i) => (
                      <Cell
                        key={i}
                        fill={
                          pt.isOptimal
                            ? '#2eb686'
                            : pt.isCurrent
                            ? '#e59a24'
                            : '#38a3d1'
                        }
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-locked-overlay">
                <Lock size={22} color="#f4be5f" />
                <h4>Gráfico Pareto en espera de datos base</h4>
                <p>
                  Faltan <strong>Relación de reflujo (RR-101)</strong> y <strong>Reboiler Duty (QI-103)</strong>.
                  OptiProcess AI no inventa curvas operativas sin puntos confirmados.
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button type="button" className="btn btn-sm" onClick={onGoToChat}>
                    Pegar captura
                  </button>
                  <button type="button" className="btn btn-sm btn-warning" onClick={onLoadDemoScenario}>
                    Ver caso de ejemplo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Sensitivity Profile */}
        <div className="chart-card">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Perfil de Sensibilidad (Reflujo vs. Servicios)</div>
              <div className="chart-card-sub">
                Impacto de R/D en duty de rehervidor (E-103), condensador (E-102) y ΔP
              </div>
            </div>
            <span className={`status-badge ${hasChartPoints ? (isDemo ? 'demo' : 'capture') : 'pending'}`}>
              {hasChartPoints ? (isDemo ? 'Demo / Sin confirmar' : 'Estimado') : 'Bloqueado'}
            </span>
          </div>

          <div className="chart-body">
            {hasChartPoints ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={project.sensitivitySeries} margin={{ top: 16, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid stroke="#202836" strokeDasharray="3 3" />
                  <XAxis dataKey="refluxRatio" stroke="#687588" fontSize={11} unit=" R/D" />
                  <YAxis stroke="#687588" fontSize={11} width={52} tickFormatter={(v) => `${Number(v).toFixed(1)} MW`} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Line
                    type="monotone"
                    dataKey="reboilerDutyMW"
                    name="Reboiler Duty (MW)"
                    stroke="#e59a24"
                    strokeWidth={2}
                    dot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="condenserDutyMW"
                    name="Condenser Duty (MW)"
                    stroke="#38a3d1"
                    strokeWidth={2}
                    dot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-locked-overlay">
                <Lock size={22} color="#f4be5f" />
                <h4>Perfil de sensibilidad bloqueado</h4>
                <p>
                  Se requieren condiciones térmicas base para ejecutar el barrido paramétrico sobre la columna.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 3. Gap vs Target Bar Chart */}
        <div className="chart-card span-2">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Brecha vs. Meta Operativa (Reportado vs. Pendiente)</div>
              <div className="chart-card-sub">
                Normalizado al 100% de la meta. Las barras ámbar con patrón indican variables aún pendientes de confirmación.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--text-secondary)' }}>
              <span>● <span style={{ color: '#2eb686' }}>Reportado</span></span>
              <span>● <span style={{ color: '#e59a24' }}>Pendiente</span></span>
            </div>
          </div>

          <div className="chart-body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gapData} margin={{ top: 14, right: 28, bottom: 10, left: 0 }}>
                <CartesianGrid stroke="#202836" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="tag" stroke="#687588" fontSize={11} />
                <YAxis stroke="#687588" fontSize={11} unit="%" domain={[0, 140]} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(value, name, props) => {
                    if (name === 'Pendiente') return ['Dato faltante / sin confirmar', 'Estado'];
                    return [`${value}% (${props.payload.rawValue} vs meta ${props.payload.rawTarget})`, 'Reportado'];
                  }}
                />
                <ReferenceLine
                  y={100}
                  stroke="#38a3d1"
                  strokeDasharray="4 4"
                  label={{ value: 'Meta 100%', fill: '#38a3d1', fontSize: 10, position: 'insideTopRight', dy: -14 }}
                />
                <Bar dataKey="reportadoPct" name="Reportado" fill="#2eb686" radius={[3, 3, 0, 0]} maxBarSize={54} isAnimationActive={false} />
                <Bar dataKey="pendiente" name="Pendiente" fill="rgba(229, 154, 36, 0.28)" stroke="#e59a24" strokeDasharray="3 3" radius={[3, 3, 0, 0]} maxBarSize={54} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Audit KPI / Balance Table */}
      <div className="panel-card">
        <div className="panel-card-header">
          <div className="panel-card-title">
            Tabla de Balance / KPIs con Trazabilidad de Fuente
          </div>
          <span className="status-badge neutral mono">
            {trace.fromFile} Archivo · {trace.fromCapture} Captura · {trace.fromDemo} Demo · {trace.pending} Pendiente
          </span>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Variable / KPI</th>
                <th>Categoría</th>
                <th>Valor reportado</th>
                <th>Meta / Ref.</th>
                <th>Fuente</th>
                <th>Detalle de origen</th>
              </tr>
            </thead>
            <tbody>
              {project.variables.map((v) => (
                <tr key={v.id} className={v.value === null ? 'row-missing' : ''}>
                  <td className="mono" style={{ fontWeight: 600 }}>{v.tag}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {v.name}
                      {v.discrepancyNote && (
                        <span title={v.discrepancyNote}>
                          <AlertTriangle size={12} color="#f4be5f" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{v.category}</td>
                  <td>
                    {v.value === null ? (
                      <span className="missing-value">Pendiente</span>
                    ) : (
                      <span className="mono">
                        {v.value.toLocaleString('es-ES')} {v.unit}
                      </span>
                    )}
                  </td>
                  <td className="mono" style={{ color: 'var(--text-muted)' }}>
                    {v.targetValue !== undefined && v.targetValue !== null
                      ? `${v.targetValue} ${v.unit}`
                      : '—'}
                  </td>
                  <td>
                    <span className={`status-badge ${sourceClass(v.source)}`}>
                      {v.source === 'Archivo' || v.source === 'Chat/Captura' ? (
                        <CheckCircle2 size={10} />
                      ) : null}
                      {v.source}
                    </span>
                  </td>
                  <td style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{v.sourceRef}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
