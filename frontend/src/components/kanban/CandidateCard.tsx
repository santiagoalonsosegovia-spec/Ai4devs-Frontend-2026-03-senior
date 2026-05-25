import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import type { CandidateCardProps, Candidate, KanbanColumn } from '../../types/kanban';
import { TOKENS } from '../../utils/kanbanTokens';
import KanbanAvatar from './KanbanAvatar';
import ScoreNumber from './ScoreNumber';

// ─── CandidateCard (draggable) ────────────────────────────────────────────────

/**
 * Draggable candidate card.
 *
 * WCAG C-2 fix: the card is wrapped in a semantic `<li>` element.
 * The inner div receives dnd-kit's spread ({...attributes}), which injects
 * role="button" + tabIndex={0} + aria-roledescription="draggable" — correct
 * interactive semantics. We do NOT override role="button" because doing so
 * (previously set to role="listitem") removed the interactive role, making
 * the element non-interactive to screen readers despite having tabIndex={0}.
 *
 * The `<li>` satisfies list semantics; the inner div satisfies button/drag
 * semantics. Both roles co-exist without conflict.
 */
const CandidateCard = React.memo(function CandidateCard({
  candidate,
  index,
  allColumns,
  onStageChange,
}: CandidateCardProps) {
  const { t } = useTranslation();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(candidate.id),
    data: { candidate },
  });

  const cardStyle: React.CSSProperties = {
    background: TOKENS.surface.card,
    borderRadius: TOKENS.layout.cardRadius,
    border: TOKENS.border.default,
    padding: `${TOKENS.layout.cardPaddingY}px ${TOKENS.layout.cardPaddingX}px`,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    cursor: 'grab',
    userSelect: 'none',
    transition: 'border-color 0.15s, opacity 0.15s',
    opacity: isDragging ? 0.4 : 1,
    transform: CSS.Translate.toString(transform),
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const targetId = Number(e.target.value);
    const targetCol = allColumns.find((c) => c.id === targetId);
    if (
      targetCol &&
      targetCol.id !== allColumns.find((c) => c.name === candidate.currentInterviewStep)?.id
    ) {
      onStageChange(candidate.id, targetCol);
    }
  };

  const currentColId =
    allColumns.find((c) => c.name === candidate.currentInterviewStep)?.id ?? '';

  return (
    <li style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {/*
       * WCAG C-2 fix: the draggable div receives role="button" from dnd-kit.
       * Interactive elements (select) must NOT be nested inside role="button"
       * (WCAG nested-interactive violation). The select is therefore rendered
       * as a sibling of the draggable div, still inside the <li>.
       */}
      <div
        ref={setNodeRef}
        style={cardStyle}
        {...listeners}
        {...attributes}
        aria-label={
          candidate.averageScore > 0
            ? t('kanban.card.ariaLabel', {
                name: candidate.fullName,
                score: candidate.averageScore,
                stage: candidate.currentInterviewStep,
              })
            : t('kanban.card.ariaLabelNoScore', {
                name: candidate.fullName,
                stage: candidate.currentInterviewStep,
              })
        }
        aria-grabbed={isDragging}
      >
        {/* Avatar + Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <KanbanAvatar name={candidate.fullName} index={index} />
          <span
            style={{
              fontSize: TOKENS.font.md,
              fontWeight: 500,
              color: TOKENS.text.primary,
              flex: 1,
            }}
          >
            {candidate.fullName}
          </span>
        </div>

        {/* Score */}
        <ScoreNumber score={candidate.averageScore} />
      </div>

      {/* Stage selector — outside the draggable div to avoid nested-interactive */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{ padding: '4px 0 0' }}
      >
        <label
          htmlFor={`stage-select-${candidate.id}`}
          style={{
            fontSize: TOKENS.font.xs,
            color: TOKENS.text.muted,
            display: 'block',
            marginBottom: 2,
          }}
        >
          {t('kanban.card.moveToStage')}
        </label>
        <select
          id={`stage-select-${candidate.id}`}
          value={currentColId}
          onChange={handleSelectChange}
          aria-label={t('kanban.card.changeStageLabel', { name: candidate.fullName })}
          className="kanban-stage-select"
          style={{
            width: '100%',
            borderRadius: 4,
            border: TOKENS.border.default,
            color: TOKENS.text.secondary,
            background: TOKENS.surface.card,
            cursor: 'pointer',
          }}
        >
          {allColumns.map((col) => (
            <option key={col.id} value={col.id}>
              {col.name}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
});

export default CandidateCard;

// ─── DragOverlayCard ──────────────────────────────────────────────────────────

/**
 * Lightweight card rendered inside DragOverlay — the floating ghost that
 * follows the cursor while dragging. It is intentionally aria-hidden because:
 * - It lives in a DnD portal outside the normal DOM tree.
 * - The screen-reader announcement (live region in KanbanBoard) already
 *   announces the drag event; duplicating it here would be confusing.
 */
export function DragOverlayCard({
  candidate,
  index,
}: {
  candidate: Candidate;
  index: number;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        background: TOKENS.surface.card,
        borderRadius: TOKENS.layout.cardRadius,
        border: TOKENS.border.dragOver,
        padding: `${TOKENS.layout.cardPaddingY}px ${TOKENS.layout.cardPaddingX}px`,
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        width: TOKENS.layout.columnWidth - TOKENS.layout.cardPaddingX * 2,
        cursor: 'grabbing',
      }}
    >
      <KanbanAvatar name={candidate.fullName} index={index} />
      <span style={{ fontSize: TOKENS.font.md, fontWeight: 500, color: TOKENS.text.primary }}>
        {candidate.fullName}
      </span>
    </div>
  );
}

// Re-export the Candidate and KanbanColumn types for convenience
export type { Candidate, KanbanColumn };
