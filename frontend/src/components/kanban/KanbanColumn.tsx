import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Badge } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import type { KanbanColumnProps } from '../../types/kanban';
import { TOKENS, getColumnAccent } from '../../utils/kanbanTokens';
import CandidateCard from './CandidateCard';

/**
 * Droppable kanban column.
 *
 * WCAG fixes applied:
 *
 * A-1 (ALTO): Column name is now an `<h2>` instead of `<span>`.
 *   This creates a proper heading hierarchy (board <h1> → column <h2>)
 *   so keyboard users can navigate between columns using the H key in
 *   NVDA/JAWS/VoiceOver.
 *
 * C-2 (CRÍTICO): The candidate list is a real `<ul>` instead of
 *   `<div role="list">`. CandidateCard already returns `<li>` items,
 *   so the markup is now semantically valid without any ARIA role hacks.
 *   The droppable ref stays on the outer `<div>` (unchanged behaviour).
 */
const KanbanColumn = React.memo(function KanbanColumn({
  column,
  candidates,
  allColumns,
  onStageChange,
}: KanbanColumnProps) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: String(column.id) });
  const accent = getColumnAccent(column.orderIndex - 1);

  return (
    <div
      ref={setNodeRef}
      aria-label={t('kanban.column.ariaLabel', { name: column.name, count: candidates.length })}
      className="kanban-column"
      style={{
        borderRadius: TOKENS.layout.columnRadius,
        border: isOver ? TOKENS.border.dragOver : TOKENS.border.default,
        background: isOver ? TOKENS.surface.columnOver : TOKENS.surface.column,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'border-color 0.15s, background 0.15s',
      }}
    >
      {/* Column header */}
      <div
        style={{
          padding: '11px 14px 10px',
          borderBottom: TOKENS.border.default,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: TOKENS.layout.headerDot,
            height: TOKENS.layout.headerDot,
            borderRadius: '50%',
            background: accent.dot,
            flexShrink: 0,
          }}
        />
        {/* WCAG A-1: <h2> instead of <span> for correct heading hierarchy */}
        <h2
          style={{
            fontSize: TOKENS.font.md,
            fontWeight: 500,
            color: TOKENS.text.primary,
            flex: 1,
            margin: 0,
          }}
        >
          {column.name}
        </h2>
        <Badge
          aria-hidden="true"
          bg=""
          style={{ background: accent.countBg, color: accent.countText, fontWeight: 500 }}
        >
          {candidates.length}
        </Badge>
      </div>

      {/* Column body — real <ul> for proper list semantics (WCAG C-2) */}
      <ul
        style={{
          padding: 10,
          margin: 0,
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          minHeight: TOKENS.layout.columnBodyMinH,
        }}
      >
        {candidates.length === 0 ? (
          <li
            aria-live="polite"
            style={{
              fontSize: TOKENS.font.sm,
              color: TOKENS.text.muted,
              border: `1.5px dashed ${TOKENS.surface.dashed}`,
              borderRadius: TOKENS.layout.cardRadius,
              padding: '16px 10px',
              textAlign: 'center',
              lineHeight: 1.6,
              listStyle: 'none',
            }}
          >
            {t('kanban.column.empty')}
          </li>
        ) : (
          candidates.map((c, i) => (
            <CandidateCard
              key={c.id}
              candidate={c}
              index={i}
              allColumns={allColumns}
              onStageChange={onStageChange}
            />
          ))
        )}
      </ul>
    </div>
  );
});

export default KanbanColumn;
