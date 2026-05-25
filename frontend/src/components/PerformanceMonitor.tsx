/**
 * PerformanceMonitor
 *
 * Development: renders a floating badge (bottom-right) showing live CWV values.
 * Production:  renders nothing; metrics are only logged to the console.
 *
 * Thresholds (web.dev):
 *   LCP  good < 2500ms  | needs-improvement < 4000ms  | poor ≥ 4000ms
 *   INP  good <  200ms  | needs-improvement <  500ms  | poor ≥  500ms
 *   CLS  good <   0.1   | needs-improvement <   0.25  | poor ≥   0.25
 */
import React, { useEffect, useRef, useState } from 'react';
import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';

// ── Types ─────────────────────────────────────────────────────────────────────

interface CWVState {
  lcp: number | null;
  inp: number | null;
  cls: number | null;
}

type MetricName = 'lcp' | 'inp' | 'cls';
type Rating = 'good' | 'needs-improvement' | 'poor';

// ── Thresholds ────────────────────────────────────────────────────────────────

const THRESHOLDS: Record<MetricName, { good: number; poor: number }> = {
  lcp: { good: 2500,  poor: 4000  },
  inp: { good:  200,  poor:  500  },
  cls: { good:  0.1,  poor:  0.25 },
};

function getRating(name: MetricName, value: number): Rating {
  if (value <= THRESHOLDS[name].good) return 'good';
  if (value <= THRESHOLDS[name].poor) return 'needs-improvement';
  return 'poor';
}

function formatValue(name: MetricName, value: number): string {
  return name === 'cls' ? value.toFixed(4) : `${Math.round(value)}ms`;
}

const RATING_COLOR: Record<Rating, string> = {
  'good':              '#4ade80',
  'needs-improvement': '#fbbf24',
  'poor':              '#f87171',
};

const RATING_ICON: Record<Rating, string> = {
  'good':              '✓',
  'needs-improvement': '△',
  'poor':              '✗',
};

const isDev = process.env.NODE_ENV === 'development';

// ── Sub-component: single metric row ─────────────────────────────────────────

interface MetricRowProps {
  label: string;
  name: MetricName;
  value: number | null;
}

function MetricRow({ label, name, value }: MetricRowProps) {
  if (value === null) {
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ color: '#888', minWidth: 28, fontWeight: 700 }}>{label}</span>
        <span style={{ color: '#555' }}>—</span>
      </div>
    );
  }
  const rating = getRating(name, value);
  const color = RATING_COLOR[rating];
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ color: '#888', minWidth: 28, fontWeight: 700 }}>{label}</span>
      <span style={{ color, fontWeight: 600 }}>{formatValue(name, value)}</span>
      <span style={{ color, fontSize: 10 }}>{RATING_ICON[rating]}</span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export const PerformanceMonitor: React.FC = () => {
  const [cwv, setCwv] = useState<CWVState>({ lcp: null, inp: null, cls: null });
  // Ref to track whether we've already logged the combined summary
  const loggedRef = useRef(false);

  useEffect(() => {
    const handle = (metric: Metric) => {
      const name = metric.name.toLowerCase() as MetricName;
      if (!['lcp', 'inp', 'cls'].includes(name)) return;

      const display = formatValue(name, metric.value);

      if (isDev) {
        // Per-metric log as it arrives
        console.log(
          `%c[CWV] ${metric.name}: ${display}  (${metric.rating})`,
          `color: ${RATING_COLOR[metric.rating as Rating] ?? '#fff'}`
        );
      }

      setCwv((prev) => ({ ...prev, [name]: metric.value }));
    };

    // reportAllChanges: true on INP and CLS so the badge updates on every
    // interaction / layout-shift event instead of only at page hide.
    onLCP(handle);
    onINP(handle, { reportAllChanges: true });
    onCLS(handle, { reportAllChanges: true });
  }, []);

  // Log the combined summary once all three metrics are available
  useEffect(() => {
    const { lcp, inp, cls } = cwv;
    if (lcp !== null && inp !== null && cls !== null && !loggedRef.current && isDev) {
      loggedRef.current = true;
      console.log(
        `%c[CWV] LCP: ${Math.round(lcp)}ms | INP: ${Math.round(inp)}ms | CLS: ${cls.toFixed(4)}`,
        'font-weight: bold; color: #60a5fa;'
      );
    }
  }, [cwv]);

  // In production: render nothing (metrics already logged above if isDev)
  if (!isDev) return null;

  return (
    <div
      role="status"
      aria-label="Core Web Vitals monitor"
      style={{
        position: 'fixed',
        bottom: 72,   // above any bottom nav; leaves room for other toasts
        right: 16,
        zIndex: 9998,
        background: 'rgba(18, 18, 18, 0.92)',
        color: '#fff',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: 12,
        fontFamily: '"Cascadia Code", "Fira Code", monospace',
        lineHeight: 1.8,
        backdropFilter: 'blur(6px)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        pointerEvents: 'none',   // never intercepts clicks
        userSelect: 'none',
        minWidth: 160,
      }}
    >
      <div
        style={{
          fontSize: 9,
          fontWeight: 700,
          color: '#666',
          textTransform: 'uppercase',
          letterSpacing: 1,
          marginBottom: 6,
        }}
      >
        Core Web Vitals
      </div>
      <MetricRow label="LCP" name="lcp" value={cwv.lcp} />
      <MetricRow label="INP" name="inp" value={cwv.inp} />
      <MetricRow label="CLS" name="cls" value={cwv.cls} />
    </div>
  );
};
