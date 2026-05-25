/** Single source of truth for all visual tokens used in the Kanban board */

export const TOKENS = {
  // ── Score colours ─────────────────────────────────────────────────────────
  score: {
    green:  { dot: "#3B6D11", bg: "#EAF3DE", text: "#27500A" },
    yellow: { dot: "#BA7517", bg: "#FAEEDA", text: "#633806" },
    gray:   { dot: "#D3D1C7", bg: "#F1EFE8", text: "#5F5E5A", border: "#B4B2A9" },
    empty:  "#D3D1C7",
  },

  // ── Column accent colours (one per step by orderIndex, cycled) ────────────
  columnAccents: [
    { dot: "#378ADD", countBg: "#E6F1FB", countText: "#0C447C" }, // index 0
    { dot: "#BA7517", countBg: "#FAEEDA", countText: "#633806" }, // index 1
    { dot: "#3B6D11", countBg: "#EAF3DE", countText: "#27500A" }, // index 2
    { dot: "#533AB7", countBg: "#EEEDFE", countText: "#3C3489" }, // index 3 (extra)
  ],

  // ── Avatar colours (cycled by candidate index) ────────────────────────────
  avatarColors: [
    { bg: "#E6F1FB", text: "#0C447C" },
    { bg: "#EEEDFE", text: "#3C3489" },
    { bg: "#E1F5EE", text: "#085041" },
    { bg: "#FBEAF0", text: "#72243E" },
  ],

  // ── Surface & border ──────────────────────────────────────────────────────
  surface: {
    page:       "#FFFFFF",
    column:     "#F5F4F0",
    columnOver: "#EBF4FC",
    card:       "#FFFFFF",
    divider:    "#E0DDD6",
    dashed:     "#D3D1C7",
  },

  border: {
    default:  "1px solid #E0DDD6",
    emphasis:  "1px solid #C8C6BC",
    focusRing: "2px solid #185FA5",
    dragOver: "1.5px solid #185FA5",
  },

  // ── Typography ────────────────────────────────────────────────────────────
  text: {
    primary:   "#2C2C2A",
    secondary: "#5F5E5A",
    muted:     "#888780",
  },

  font: {
    xs:  11,
    sm:  12,
    md:  13,
    lg:  18,
  },

  // ── Layout ────────────────────────────────────────────────────────────────
  layout: {
    columnWidth:     220,   // px
    columnGap:        12,   // px
    columnRadius:     12,   // px
    cardRadius:        8,   // px
    cardPaddingX:     12,   // px
    cardPaddingY:     10,   // px
    columnBodyMinH:  120,   // px
    avatarSize:       30,   // px
    scoreCircle:      24,   // px
    scoreDot:         10,   // px
    headerDot:         8,   // px
    backBtn:          32,   // px
  },
} as const;

/** Returns score tier based on value */
export function getScoreTier(score: number): "green" | "yellow" | "gray" {
  if (score > 3)  return "green";
  if (score >= 1) return "yellow";
  return "gray";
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
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
