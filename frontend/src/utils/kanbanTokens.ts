/** Single source of truth for all visual tokens used in the Kanban board */
export const TOKENS = {
  // ── Score colours ─────────────────────────────────────────────────────────
  score: {
    green:  { dot: '#3B6D11', bg: '#EAF3DE', text: '#27500A' },
    yellow: { dot: '#BA7517', bg: '#FAEEDA', text: '#633806' },
    gray:   { dot: '#D3D1C7', bg: '#F1EFE8', text: '#5F5E5A', border: '#B4B2A9' },
    empty:  '#D3D1C7',
  },

  // ── Column accent colours (cycled by orderIndex) ──────────────────────────
  columnAccents: [
    { dot: '#378ADD', countBg: '#E6F1FB', countText: '#0C447C' },
    { dot: '#BA7517', countBg: '#FAEEDA', countText: '#633806' },
    { dot: '#3B6D11', countBg: '#EAF3DE', countText: '#27500A' },
    { dot: '#533AB7', countBg: '#EEEDFE', countText: '#3C3489' },
  ],

  // ── Avatar colours (cycled by candidate index) ────────────────────────────
  avatarColors: [
    { bg: '#E6F1FB', text: '#0C447C' },
    { bg: '#EEEDFE', text: '#3C3489' },
    { bg: '#E1F5EE', text: '#085041' },
    { bg: '#FBEAF0', text: '#72243E' },
  ],

  // ── Surface & border ──────────────────────────────────────────────────────
  surface: {
    page:       '#FFFFFF',
    column:     '#F5F4F0',
    columnOver: '#EBF4FC',
    card:       '#FFFFFF',
    divider:    '#E0DDD6',
    dashed:     '#D3D1C7',
  },

  border: {
    default:   '1px solid #E0DDD6',
    emphasis:  '1px solid #C8C6BC',
    focusRing: '0 0 0 2px #185FA5',
    dragOver:  '1.5px solid #185FA5',
  },

  // ── Typography ────────────────────────────────────────────────────────────
  text: {
    primary:   '#2C2C2A',
    secondary: '#5F5E5A',
    muted:     '#888780',
  },

  font: {
    xs: 11,
    sm: 12,
    md: 13,
    lg: 18,
  },

  // ── Layout ────────────────────────────────────────────────────────────────
  layout: {
    columnWidth:    220,
    columnGap:       12,
    columnRadius:    12,
    cardRadius:       8,
    cardPaddingX:    12,
    cardPaddingY:    10,
    columnBodyMinH: 120,
    avatarSize:      30,
    scoreCircle:     24,
    scoreDot:        10,
    headerDot:        8,
  },
} as const;

/** Returns score colour tier based on value */
export function getScoreTier(score: number): 'green' | 'yellow' | 'gray' {
  if (score > 3)  return 'green';
  if (score >= 1) return 'yellow';
  return 'gray';
}

/** Returns the column accent for a given 0-based index */
export function getColumnAccent(index: number) {
  return TOKENS.columnAccents[index % TOKENS.columnAccents.length];
}

/** Returns the avatar colour for a given 0-based index */
export function getAvatarColor(index: number) {
  return TOKENS.avatarColors[index % TOKENS.avatarColors.length];
}

/** Returns initials (max 2 chars) from a full name */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
