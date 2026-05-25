import React from 'react';
import { useTranslation } from 'react-i18next';
import { TOKENS, getScoreTier } from '../../utils/kanbanTokens';

interface ScoreNumberProps {
  score: number;
}

/**
 * Circular score badge.
 * - score > 0: coloured background (green / yellow) with the numeric value.
 * - score === 0: grey with a dash — means "no interviews recorded yet",
 *   NOT a low score. The aria-label conveys this to screen readers.
 */
const ScoreNumber: React.FC<ScoreNumberProps> = ({ score }) => {
  const { t } = useTranslation();
  const tier = getScoreTier(score);
  const { bg, text } = TOKENS.score[tier];
  const border = tier === 'gray' ? `1px solid ${TOKENS.score.gray.border}` : 'none';

  return (
    <div
      role="img"
      aria-label={score > 0 ? t('kanban.card.scoreLabel', { score }) : t('kanban.card.noScore')}
      style={{
        width: TOKENS.layout.scoreCircle,
        height: TOKENS.layout.scoreCircle,
        borderRadius: '50%',
        background: bg,
        color: text,
        border,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: TOKENS.font.sm,
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      {score > 0 ? score : '–'}
    </div>
  );
};

export default ScoreNumber;
