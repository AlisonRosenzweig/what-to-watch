import { useEffect, useMemo, useState } from 'react';
import { Check, Tv, X } from 'lucide-react';
import { ALL_SERVICE_IDS, STREAMING_SERVICES } from '../data/constants';
import type { CatalogTitle, ServiceId } from '../types/catalog';

interface ServicePickerModalProps {
  isOnboarding: boolean;
  initialServices: ServiceId[];
  titles: CatalogTitle[];
  onSave: (services: ServiceId[]) => void;
  onClose?: () => void;
}

export function ServicePickerModal({
  isOnboarding,
  initialServices,
  titles,
  onSave,
  onClose,
}: ServicePickerModalProps) {
  const [draft, setDraft] = useState<ServiceId[]>(initialServices);

  useEffect(() => {
    if (isOnboarding) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOnboarding, onClose]);

  const countsByService = useMemo(() => {
    const counts = {} as Record<ServiceId, number>;
    for (const id of ALL_SERVICE_IDS) counts[id] = 0;
    for (const title of titles) {
      for (const svc of title.services) {
        counts[svc] = (counts[svc] || 0) + 1;
      }
    }
    return counts;
  }, [titles]);

  const matchingTotal = useMemo(() => {
    if (draft.length === 0) return 0;
    const active = new Set(draft);
    return titles.filter((t) => t.services.some((s) => active.has(s))).length;
  }, [draft, titles]);

  const toggleService = (id: ServiceId) => {
    setDraft((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => setDraft([...ALL_SERVICE_IDS]);
  const handleClear = () => setDraft([]);

  const handleConfirm = () => {
    onSave(draft);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-picker-title"
      onClick={(e) => {
        if (!isOnboarding && onClose && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-panel is-narrow">
        <div className="modal-header">
          <div>
            <h2 id="service-picker-title" className="modal-title">
              {isOnboarding ? 'Which streaming services do you have?' : 'My Streaming Services'}
            </h2>
            <p className="modal-subtitle">
              Saved locally in your browser — no account needed. US subscription catalogs.
            </p>
          </div>
          {!isOnboarding && onClose && (
            <button
              type="button"
              id="close-service-picker-btn"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close service picker"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="modal-body">
          <div className="service-picker-toolbar">
            <span className="service-picker-count">
              <strong>{draft.length}</strong> of {STREAMING_SERVICES.length} selected ·{' '}
              {matchingTotal} titles available
            </span>
            <div className="service-quick-links">
              <button
                type="button"
                id="select-all-services-btn"
                className="text-link-btn"
                onClick={handleSelectAll}
              >
                Select all
              </button>
              {draft.length > 0 && (
                <button
                  type="button"
                  id="clear-services-btn"
                  className="text-link-btn"
                  onClick={handleClear}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="service-grid">
            {STREAMING_SERVICES.map((svc) => {
              const selected = draft.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  id={`service-option-${svc.id}`}
                  className="service-option-card"
                  aria-pressed={selected}
                  onClick={() => toggleService(svc.id)}
                >
                  <div className="service-option-left">
                    <span
                      className="service-swatch"
                      style={{ backgroundColor: svc.accent }}
                      aria-hidden="true"
                    />
                    <div>
                      <span className="service-option-name">{svc.name}</span>
                      <span className="service-option-meta">
                        {countsByService[svc.id] ?? 0} titles in catalog
                      </span>
                    </div>
                  </div>
                  <span className="service-check-circle" aria-hidden="true">
                    {selected && <Check size={13} strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="modal-footer">
            <span className="modal-footer-note">
              <Tv size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              You can change these anytime from the top bar.
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {isOnboarding && draft.length === 0 && (
                <button
                  type="button"
                  id="onboarding-browse-all-btn"
                  className="btn-secondary"
                  onClick={() => onSave([...ALL_SERVICE_IDS])}
                >
                  Browse all 8
                </button>
              )}
              <button
                type="button"
                id="save-services-btn"
                className="btn-primary"
                disabled={draft.length === 0}
                onClick={handleConfirm}
              >
                {isOnboarding ? 'Start Browsing' : 'Save Services'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
