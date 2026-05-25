import React from 'react';
import { Button } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { TOKENS } from '../../utils/kanbanTokens';

interface KanbanSkeletonProps {
  /** If the position name is already known, render it instead of a shimmer */
  positionName: string;
  /** Number of placeholder columns to render (defaults to 3 if unknown) */
  columnCount: number;
  onBack: () => void;
}

function SkeletonCard({ id }: { id: number }) {
  return (
    <div
      style={{
        background: TOKENS.surface.card,
        borderRadius: TOKENS.layout.cardRadius,
        border: TOKENS.border.default,
        padding: `${TOKENS.layout.cardPaddingY}px ${TOKENS.layout.cardPaddingX}px`,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
      aria-hidden="true"
    >
      {/* Avatar + name row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <div
          style={{
            width: TOKENS.layout.avatarSize,
            height: TOKENS.layout.avatarSize,
            borderRadius: '50%',
            background: '#E8E6E0',
            flexShrink: 0,
          }}
        />
        <div style={{ height: 12, background: '#E8E6E0', borderRadius: 4, flex: 1 }} />
      </div>
      {/* Score circle — same height as scoreCircle token to prevent CLS */}
      <div
        style={{
          height: TOKENS.layout.scoreCircle,
          width: TOKENS.layout.scoreCircle,
          background: '#E8E6E0',
          borderRadius: '50%',
          flexShrink: 0,
        }}
      />
      {/* Select placeholder — label + input rows match real card height */}
      <div>
        <div
          style={{ height: 10, background: '#E8E6E0', borderRadius: 4, width: '30%', marginBottom: 2 }}
        />
        <div style={{ height: 28, background: '#E8E6E0', borderRadius: 4, width: '100%' }} />
      </div>
      {/* Hidden label so list semantics make sense */}
      <span className="visually-hidden">{`Candidate ${id + 1}`}</span>
    </div>
  );
}

/**
 * Full-layout skeleton shown while the initial API calls are in flight.
 * Mirrors the exact dimensions of the real board (header + columns + cards)
 * to prevent Cumulative Layout Shift (CLS) when the data arrives.
 */
const KanbanSkeleton: React.FC<KanbanSkeletonProps> = ({ positionName, columnCount, onBack }) => {
  const { t } = useTranslation();

  return (
    <div
      aria-busy="true"
      aria-label={t('kanban.loading.ariaLabel')}
      className="kanban-wrapper"
    >
      {/* Header rendered during loading — prevents CLS when board appears */}
      <div className="kanban-header" style={{ borderBottom: TOKENS.border.default }}>
        <Button
          variant="outline-secondary"
          size="sm"
          aria-label={t('kanban.backButton')}
          onClick={onBack}
          className="kanban-back-btn"
        >
          ←
        </Button>
        {positionName ? (
          <h1 className="kanban-header__title" style={{ color: TOKENS.text.primary }}>
            {positionName}
          </h1>
        ) : (
          <div
            aria-hidden="true"
            className="kanban-header__title"
            style={{ height: TOKENS.font.lg, background: '#E0DDD6', borderRadius: 4 }}
          />
        )}
        <div
          aria-hidden="true"
          className="kanban-header__badge"
          style={{ background: TOKENS.surface.column, border: TOKENS.border.default }}
        >
          <div style={{ height: 10, width: 60, background: '#E0DDD6', borderRadius: 4 }} />
        </div>
      </div>

      <div className="kanban-board">
        <div className="kanban-columns">
          {Array.from({ length: columnCount }, (_, colIdx) => (
            <div
              key={colIdx}
              className="kanban-column"
              style={{
                borderRadius: TOKENS.layout.columnRadius,
                border: TOKENS.border.default,
                background: TOKENS.surface.column,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '11px 14px 10px',
                  borderBottom: TOKENS.border.default,
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: TOKENS.layout.headerDot,
                    height: TOKENS.layout.headerDot,
                    borderRadius: '50%',
                    background: '#D0CEC8',
                    flexShrink: 0,
                  }}
                />
                <div style={{ height: 12, background: '#D0CEC8', borderRadius: 4, flex: 1 }} />
              </div>
              <div
                style={{
                  padding: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  minHeight: TOKENS.layout.columnBodyMinH,
                }}
              >
                <SkeletonCard id={0} />
                <SkeletonCard id={1} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KanbanSkeleton;
