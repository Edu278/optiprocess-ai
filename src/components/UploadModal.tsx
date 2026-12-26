import React, { useRef, useState } from 'react';
import { X, Upload, FileCode2, FileSpreadsheet, FileImage, ArrowRight } from 'lucide-react';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onFileSelected: (file: File) => void;
  onSelectPreset: (preset: 'pfd' | 'dwsim' | 'empty') => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
  onFileSelected,
  onSelectPreset,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  if (!open) return null;

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelected(files[0]);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="upload-modal-title">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="upload-modal-title">Cargar archivo o simulación original</h3>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div
            className={`dropzone-box ${dragging ? 'drag-active' : ''}`}
            style={{ maxWidth: '100%', padding: '26px 20px', textAlign: 'center', cursor: 'pointer' }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              accept=".pdf,.hsc,.hsz,.bkp,.apw,.apwz,.dwxmz,.dwxml,.xml,.csv,.json,image/*"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <Upload size={26} color="#38a3d1" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>
              Arrastra tu archivo aquí o haz clic para seleccionar
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>
              El visor respetará el archivo original sin redibujar ni inventar datos.
            </div>
            <div className="format-chips">
              <span className="format-chip">.pdf</span>
              <span className="format-chip">.hsc (HYSYS)</span>
              <span className="format-chip">.bkp / .apw (Aspen+)</span>
              <span className="format-chip">.dwxmz / .xml (DWSIM)</span>
              <span className="format-chip">.csv / .json</span>
              <span className="format-chip">.png / .jpg</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="nav-section-label" style={{ padding: 0 }}>
              O prueba con un escenario realista de validación comercial
            </div>

            <button
              type="button"
              className="scenario-option"
              onClick={() => {
                onSelectPreset('pfd');
                onClose();
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                <FileImage size={18} color="#e59a24" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                    PDF de PFD sin tabla de balance (T-101 Despropanizadora)
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    Estado parcial realista: equipos detectados, variables y KPIs bloqueados hasta aportar datos.
                  </div>
                </div>
              </div>
              <ArrowRight size={15} color="#687588" />
            </button>

            <button
              type="button"
              className="scenario-option"
              onClick={() => {
                onSelectPreset('dwsim');
                onClose();
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                <FileCode2 size={18} color="#2eb686" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                    XML estructurado de DWSIM (Absorción MDEA C-201)
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    5 variables leídas del archivo + 2 pendientes (spec H₂S y tarifa de vapor MP).
                  </div>
                </div>
              </div>
              <ArrowRight size={15} color="#687588" />
            </button>

            <button
              type="button"
              className="scenario-option"
              onClick={() => {
                onSelectPreset('empty');
                onClose();
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                <FileSpreadsheet size={18} color="#687588" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                    Estado vacío (Solo dropzone limpia)
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    Para probar la carga desde cero con un archivo real de tu equipo.
                  </div>
                </div>
              </div>
              <ArrowRight size={15} color="#687588" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
