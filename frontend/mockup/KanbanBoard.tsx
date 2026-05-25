import React, { useRef, useState, useCallback } from "react";
import type { KanbanBoardProps, CandidateCardProps, KanbanColumnProps, ScoreDotsProps, ScoreNumberProps, InterviewStep } from "./types";
import { TOKENS, getScoreTier, getColumnAccent, getAvatarColor, getInitials } from "./tokens";

// ─── ScoreDots ────────────────────────────────────────────────────────────────

function ScoreDots({ score }: ScoreDotsProps) {
  const tier = getScoreTier(score);
  const filledColor = TOKENS.score[tier].dot;

  return (
    <div style={{ display: "flex", gap: 4 }} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          style={{
            width: TOKENS.layout.scoreDot,
            height: TOKENS.layout.scoreDot,
            borderRadius: "50%",
            background: i < score ? filledColor : TOKENS.score.empty,
            display: "inline-block",
          }}
        />
      ))}
    </div>
  );
}

// ─── ScoreNumber ──────────────────────────────────────────────────────────────

function ScoreNumber({ score }: ScoreNumberProps) {
  const tier = getScoreTier(score);
  const { bg, text } = TOKENS.score[tier];
  const border = tier === "gray" ? `1px solid ${TOKENS.score.gray.border}` : "none";

  return (
    <div
      role="img"
      aria-label={`Puntuación: ${score} de 5`}
      style={{
        width: TOKENS.layout.scoreCircle,
        height: TOKENS.layout.scoreCircle,
        borderRadius: "50%",
        background: bg,
        color: text,
        border,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: TOKENS.font.sm,
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      {score}
    </div>
  );
}

// ─── CandidateCard ────────────────────────────────────────────────────────────

function CandidateCard({ candidate, index, onDragStart, onDragEnd, onKeyMove }: CandidateCardProps) {
  const av = getAvatarColor(index);
  const [focused, setFocused] = useState(false);

  return (
    <div
      draggable
      tabIndex={0}
      role="listitem"
      aria-label={`${candidate.fullName}, puntuación ${candidate.averageScore} de 5. Usa ← → para mover entre columnas.`}
      onDragStart={() => onDragStart(candidate.id)}
      onDragEnd={onDragEnd}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); onKeyMove(candidate.id, 1); }
        if (e.key === "ArrowLeft")  { e.preventDefault(); onKeyMove(candidate.id, -1); }
      }}
      style={{
        background: TOKENS.surface.card,
        borderRadius: TOKENS.layout.cardRadius,
        border: focused ? TOKENS.border.focusRing : TOKENS.border.default,
        padding: `${TOKENS.layout.cardPaddingY}px ${TOKENS.layout.cardPaddingX}px`,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        cursor: "grab",
        userSelect: "none",
        outline: "none",
        transition: "border-color 0.15s",
      }}
    >
      {/* Avatar + Name */}
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <div
          aria-hidden="true"
          style={{
            width: TOKENS.layout.avatarSize,
            height: TOKENS.layout.avatarSize,
            borderRadius: "50%",
            background: av.bg,
            color: av.text,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: TOKENS.font.xs,
            fontWeight: 500,
            flexShrink: 0,
          }}
        >
          {getInitials(candidate.fullName)}
        </div>
        <span style={{ fontSize: TOKENS.font.md, fontWeight: 500, color: TOKENS.text.primary }}>
          {candidate.fullName}
        </span>
      </div>

      {/* Score */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <ScoreDots score={candidate.averageScore} />
        <ScoreNumber score={candidate.averageScore} />
      </div>
    </div>
  );
}

// ─── KanbanColumn ─────────────────────────────────────────────────────────────

function KanbanColumn({
  column, candidates, isDragOver,
  onDragOver, onDragLeave, onDrop,
  onDragStart, onDragEnd, onKeyMove,
}: KanbanColumnProps) {
  const accent = getColumnAccent(column.orderIndex - 1);

  return (
    <div
      role="list"
      aria-label={`Columna: ${column.name}`}
      onDragOver={(e) => { e.preventDefault(); onDragOver(column.id); }}
      onDragLeave={onDragLeave}
      onDrop={() => onDrop(column.id)}
      style={{
        width: TOKENS.layout.columnWidth,
        flexShrink: 0,
        borderRadius: TOKENS.layout.columnRadius,
        border: isDragOver ? TOKENS.border.dragOver : TOKENS.border.default,
        background: isDragOver ? TOKENS.surface.columnOver : TOKENS.surface.column,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "border-color 0.15s, background 0.15s",
      }}
    >
      {/* Column header */}
      <div style={{
        padding: "11px 14px 10px",
        borderBottom: TOKENS.border.default,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}>
        <span
          aria-hidden="true"
          style={{
            width: TOKENS.layout.headerDot,
            height: TOKENS.layout.headerDot,
            borderRadius: "50%",
            background: accent.dot,
            flexShrink: 0,
          }}
        />
        <span style={{ fontSize: TOKENS.font.md, fontWeight: 500, color: TOKENS.text.primary, flex: 1 }}>
          {column.name}
        </span>
        <span style={{
          fontSize: TOKENS.font.xs,
          fontWeight: 500,
          background: accent.countBg,
          color: accent.countText,
          borderRadius: 10,
          padding: "2px 7px",
        }}>
          {candidates.length}
        </span>
      </div>

      {/* Column body */}
      <div style={{
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minHeight: TOKENS.layout.columnBodyMinH,
      }}>
        {candidates.length === 0 ? (
          <div style={{
            fontSize: TOKENS.font.sm,
            color: TOKENS.text.muted,
            border: `1.5px dashed ${TOKENS.surface.dashed}`,
            borderRadius: TOKENS.layout.cardRadius,
            padding: "16px 10px",
            textAlign: "center",
            lineHeight: 1.6,
          }}>
            Sin candidatos en esta fase
          </div>
        ) : (
          candidates.map((c, i) => (
            <CandidateCard
              key={c.id}
              candidate={c}
              index={i}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onKeyMove={onKeyMove}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ─── KanbanBoard (main export) ────────────────────────────────────────────────

export default function KanbanBoard({
  positionName,
  columns,
  candidates,
  onStageChange,
  onBack,
  isLoading = false,
  error = null,
}: KanbanBoardProps) {
  const dragId = useRef<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<number | null>(null);

  const handleDragStart = useCallback((id: string) => { dragId.current = id; }, []);
  const handleDragEnd   = useCallback(() => { dragId.current = null; setDragOverCol(null); }, []);
  const handleDragOver  = useCallback((colId: number) => setDragOverCol(colId), []);
  const handleDragLeave = useCallback(() => setDragOverCol(null), []);

  const handleDrop = useCallback((colId: number) => {
    if (!dragId.current) return;
    const step = columns.find((c) => c.id === colId);
    if (!step) return;
    onStageChange(dragId.current, step as unknown as InterviewStep);
    dragId.current = null;
    setDragOverCol(null);
  }, [columns, onStageChange]);

  const handleKeyMove = useCallback((candidateId: string, dir: 1 | -1) => {
    const cand = candidates.find((c) => c.id === candidateId);
    if (!cand) return;
    const sorted = [...columns].sort((a, b) => a.orderIndex - b.orderIndex);
    const ci = sorted.findIndex((c) => c.name === cand.currentInterviewStep);
    const next = sorted[ci + dir];
    if (next) onStageChange(candidateId, next as unknown as InterviewStep);
  }, [candidates, columns, onStageChange]);

  if (isLoading) {
    return (
      <div style={{ padding: 24, color: TOKENS.text.secondary, fontSize: TOKENS.font.md }}>
        Cargando posición…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24, color: "#A32D2D", fontSize: TOKENS.font.md }}>
        Error: {error}
      </div>
    );
  }

  const sortedColumns = [...columns].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div style={{ fontFamily: "Inter, system-ui, sans-serif", padding: 24, maxWidth: 960, margin: "0 auto" }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        marginBottom: 24, paddingBottom: 16,
        borderBottom: TOKENS.border.default,
      }}>
        <button
          aria-label="Volver a la lista de posiciones"
          onClick={onBack}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "0 0 0 2px #185FA5"; }}
          onBlur={(e)  => { e.currentTarget.style.boxShadow = "none"; }}
          style={{
            width: TOKENS.layout.backBtn,
            height: TOKENS.layout.backBtn,
            borderRadius: 8,
            border: TOKENS.border.emphasis,
            background: "transparent",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: TOKENS.text.secondary,
            fontSize: 16, flexShrink: 0,
            outline: "none",
          }}
        >
          ←
        </button>
        <h1 style={{ fontSize: TOKENS.font.lg, fontWeight: 500, color: TOKENS.text.primary, margin: 0 }}>
          {positionName}
        </h1>
      </div>

      {/* Board with horizontal scroll */}
      <div style={{ overflowX: "auto", paddingBottom: 8 }}>
        <div style={{
          display: "flex",
          flexDirection: "row",
          gap: TOKENS.layout.columnGap,
          minWidth: "max-content",
        }}>
          {sortedColumns.map((col) => {
            const colCandidates = candidates.filter(
              (c) => c.currentInterviewStep === col.name
            );
            return (
              <KanbanColumn
                key={col.id}
                column={col}
                candidates={colCandidates}
                isDragOver={dragOverCol === col.id}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onKeyMove={handleKeyMove}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile responsive */}
      <style>{`
        @media (max-width: 768px) {
          .kb-board { flex-direction: column !important; min-width: unset !important; }
          .kb-col   { width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
