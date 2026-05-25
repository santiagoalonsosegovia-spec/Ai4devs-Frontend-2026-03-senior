import React from 'react';
import { TOKENS, getAvatarColor, getInitials } from '../../utils/kanbanTokens';

interface KanbanAvatarProps {
  /** Candidate full name — used to derive initials */
  name: string;
  /** Candidate list index — drives the avatar colour palette rotation */
  index: number;
}

/**
 * Circular avatar with initials and a colour derived from the candidate's
 * list position. Marked aria-hidden because the parent draggable element
 * carries the full accessible label (name + stage + score).
 */
const KanbanAvatar: React.FC<KanbanAvatarProps> = ({ name, index }) => {
  const av = getAvatarColor(index);
  return (
    <div
      aria-hidden="true"
      style={{
        width: TOKENS.layout.avatarSize,
        height: TOKENS.layout.avatarSize,
        borderRadius: '50%',
        background: av.bg,
        color: av.text,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: TOKENS.font.xs,
        fontWeight: 500,
        flexShrink: 0,
      }}
    >
      {getInitials(name)}
    </div>
  );
};

export default KanbanAvatar;
