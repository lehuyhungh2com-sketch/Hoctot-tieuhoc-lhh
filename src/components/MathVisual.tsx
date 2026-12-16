import React from 'react';
import { VisualDiagram } from '../types';

interface MathVisualProps {
  visual: VisualDiagram;
  compact?: boolean;
}

export const MathVisual: React.FC<MathVisualProps> = ({ visual, compact = false }) => {
  const maxWidthClass = compact ? 'max-w-[260px]' : 'max-w-[360px]';

  if (visual.kind === 'protractor') {
    const cx = 160;
    const cy = 140;
    const r = 110;
    const rad = (visual.angle * Math.PI) / 180;
    const rayX = cx + (r + 14) * Math.cos(-rad);
    const rayY = cy + (r + 14) * Math.sin(-rad);
    const arcR = 44;
    const arcX = cx + arcR * Math.cos(-rad);
    const arcY = cy + arcR * Math.sin(-rad);
    const largeArc = visual.angle > 180 ? 1 : 0;

    const ticks = Array.from({ length: 19 }, (_, i) => i * 10);

    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 320 170" className="w-full h-auto" role="img" aria-label={`Thước đo góc ${visual.angle} độ`}>
          {/* Semicircle protractor */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`}
            fill="#EFF6FF"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
          <path
            d={`M ${cx - r + 24} ${cy} A ${r - 24} ${r - 24} 0 0 1 ${cx + r - 24} ${cy}`}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {ticks.map((deg) => {
            const tRad = (deg * Math.PI) / 180;
            const inner = deg % 30 === 0 ? r - 14 : r - 8;
            const x1 = cx + inner * Math.cos(-tRad);
            const y1 = cy + inner * Math.sin(-tRad);
            const x2 = cx + r * Math.cos(-tRad);
            const y2 = cy + r * Math.sin(-tRad);
            const lx = cx + (r - 22) * Math.cos(-tRad);
            const ly = cy + (r - 22) * Math.sin(-tRad);
            return (
              <g key={deg}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth={deg % 30 === 0 ? 1.6 : 0.9} />
                {deg % 30 === 0 && (
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#334155"
                    fontWeight="600"
                    className="font-math"
                  >
                    {deg}°
                  </text>
                )}
              </g>
            );
          })}
          {/* Angle sector */}
          <path
            d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcX} ${arcY} Z`}
            fill="rgba(2, 132, 199, 0.22)"
            stroke="#0284C7"
            strokeWidth="1.5"
          />
          {/* Base ray (0 deg) */}
          <line x1={cx} y1={cy} x2={cx + r + 14} y2={cy} stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Second ray */}
          <line x1={cx} y1={cy} x2={rayX} y2={rayY} stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="4" fill="#0F172A" />
          {visual.label && (
            <text x={cx} y={cy + 18} textAnchor="middle" fontSize="11" fill="#334155" fontWeight="600">
              {visual.label}
            </text>
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'angle_clock') {
    const cx = 110;
    const cy = 95;
    const r = 74;
    const hourAngleDeg = ((visual.hour % 12) + visual.minute / 60) * 30 - 90;
    const minAngleDeg = visual.minute * 6 - 90;
    const hRad = (hourAngleDeg * Math.PI) / 180;
    const mRad = (minAngleDeg * Math.PI) / 180;
    const hx = cx + 42 * Math.cos(hRad);
    const hy = cy + 42 * Math.sin(hRad);
    const mx = cx + 58 * Math.cos(mRad);
    const my = cy + 58 * Math.sin(mRad);

    const arcR = 26;
    const ax1 = cx + arcR * Math.cos(mRad);
    const ay1 = cy + arcR * Math.sin(mRad);
    const ax2 = cx + arcR * Math.cos(hRad);
    const ay2 = cy + arcR * Math.sin(hRad);

    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 220 200" className="w-full h-auto" role="img" aria-label={`Đồng hồ chỉ ${visual.hour} giờ`}>
          <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#334155" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => {
            const num = i === 0 ? 12 : i;
            const ang = ((i * 30 - 90) * Math.PI) / 180;
            const nx = cx + (r - 14) * Math.cos(ang);
            const ny = cy + (r - 14) * Math.sin(ang) + 4;
            return (
              <text key={num} x={nx} y={ny} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B" className="font-math">
                {num}
              </text>
            );
          })}
          <path
            d={`M ${cx} ${cy} L ${ax1} ${ay1} A ${arcR} ${arcR} 0 0 1 ${ax2} ${ay2} Z`}
            fill="rgba(217, 119, 6, 0.25)"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <line x1={cx} y1={cy} x2={mx} y2={my} stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="4.5" fill="#0F172A" />
          {visual.label && (
            <text x={cx} y={188} textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">
              {visual.label}
            </text>
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'balance_scale') {
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 320 165" className="w-full h-auto" role="img" aria-label="Cân thăng bằng">
          {/* Base & Pillar */}
          <path d="M 120 148 L 200 148 L 190 135 L 130 135 Z" fill="#475569" />
          <rect x="155" y="45" width="10" height="90" rx="3" fill="#64748B" />
          {/* Beam */}
          <line x1="55" y1="50" x2="265" y2="50" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="160" cy="50" r="6" fill="#0284C7" />
          {/* Left Pan */}
          <line x1="65" y1="50" x2="45" y2="100" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="65" y1="50" x2="85" y2="100" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M 28 100 L 102 100 Q 65 118 28 100 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <rect x="26" y="72" width="78" height="28" rx="6" fill="#DBEAFE" stroke="#0284C7" strokeWidth="1.5" />
          <text x="65" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369A1" className="font-math">
            {visual.leftLabel}
          </text>
          {/* Right Pan */}
          <line x1="255" y1="50" x2="235" y2="100" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="255" y1="50" x2="275" y2="100" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M 218 100 L 292 100 Q 255 118 218 100 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <rect x="216" y="72" width="78" height="28" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <text x="255" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309" className="font-math">
            {visual.rightLabel}
          </text>
        </svg>
      </div>
    );
  }

  if (visual.kind === 'fraction_bar') {
    const renderBar = (num: number, den: number, yOffset: number, fillHex: string) => {
      const totalW = 280;
      const cellW = totalW / den;
      return (
        <g transform={`translate(20, ${yOffset})`}>
          {Array.from({ length: den }, (_, i) => (
            <rect
              key={i}
              x={i * cellW}
              y={0}
              width={cellW}
              height={32}
              fill={i < num ? fillHex : '#FFFFFF'}
              stroke="#334155"
              strokeWidth="1.5"
            />
          ))}
        </g>
      );
    };

    const hasCompare = typeof visual.compareNumerator === 'number' && typeof visual.compareDenominator === 'number';
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox={`0 0 320 ${hasCompare ? 115 : 68}`} className="w-full h-auto" role="img" aria-label={visual.label || 'Băng phân số'}>
          {renderBar(visual.numerator, visual.denominator, 12, '#38BDF8')}
          {hasCompare && renderBar(visual.compareNumerator!, visual.compareDenominator!, 62, '#34D399')}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'parallelogram') {
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 320 155" className="w-full h-auto" role="img" aria-label="Hình bình hành">
          {/* Parallelogram */}
          <polygon
            points="85,25 275,25 235,115 45,115"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          {/* Height dashed line */}
          <line x1="85" y1="25" x2="85" y2="115" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 4" />
          {/* Right angle symbol */}
          <polyline points="85,103 97,103 97,115" fill="none" stroke="#DC2626" strokeWidth="1.5" />
          {/* Labels */}
          <text x="92" y="72" fontSize="12" fontWeight="700" fill="#DC2626" className="font-math">
            h = {visual.height} {visual.unit}
          </text>
          <text x="145" y="138" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A" className="font-math">
            Đáy a = {visual.base} {visual.unit}
          </text>
          {visual.slantLabel && (
            <text x="268" y="74" fontSize="11" fontWeight="600" fill="#0369A1" className="font-math">
              {visual.slantLabel}
            </text>
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'rhombus') {
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 300 160" className="w-full h-auto" role="img" aria-label="Hình thoi">
          <polygon points="150,18 255,80 150,142 45,80" fill="#ECFDF5" stroke="#059669" strokeWidth="2.2" />
          <line x1="45" y1="80" x2="255" y2="80" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="5 4" />
          <line x1="150" y1="18" x2="150" y2="142" stroke="#D97706" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="200" y="72" fontSize="11" fontWeight="700" fill="#0369A1" className="font-math">
            {visual.d1} {visual.unit}
          </text>
          <text x="158" y="46" fontSize="11" fontWeight="700" fill="#B45309" className="font-math">
            {visual.d2} {visual.unit}
          </text>
        </svg>
      </div>
    );
  }

  if (visual.kind === 'bar_chart') {
    const maxVal = Math.max(...visual.bars.map((b) => b.value), 10);
    const chartH = 110;
    const baseLineY = 135;
    const barWidth = 42;
    const gap = 22;

    return (
      <div className="w-full max-w-[390px] mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3">
        <p className="text-xs font-semibold text-slate-700 text-center mb-1">{visual.title}</p>
        <svg viewBox="0 0 320 168" className="w-full h-auto" role="img" aria-label={visual.title}>
          {/* Grid lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = baseLineY - chartH * ratio;
            return (
              <line key={ratio} x1="36" y1={y} x2="302" y2={y} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            );
          })}
          {/* Axes */}
          <line x1="36" y1="18" x2="36" y2={baseLineY} stroke="#475569" strokeWidth="1.5" />
          <line x1="36" y1={baseLineY} x2="302" y2={baseLineY} stroke="#475569" strokeWidth="1.5" />
          {visual.bars.map((bar, idx) => {
            const h = (bar.value / maxVal) * (chartH - 8);
            const x = 52 + idx * (barWidth + gap);
            const y = baseLineY - h;
            return (
              <g key={bar.label}>
                <rect x={x} y={y} width={barWidth} height={h} rx="4" fill={bar.color || '#0284C7'} />
                <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A" className="font-math">
                  {bar.value}
                </text>
                <text x={x + barWidth / 2} y={baseLineY + 16} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                  {bar.label}
                </text>
              </g>
            );
          })}
          <text x="12" y="24" fontSize="10" fill="#64748B">
            ({visual.unit})
          </text>
        </svg>
      </div>
    );
  }

  if (visual.kind === 'lines_relation') {
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 280 140" className="w-full h-auto" role="img" aria-label="Quan hệ hai đường thẳng">
          {visual.relation === 'perpendicular' ? (
            <>
              <line x1="40" y1="75" x2="240" y2="75" stroke="#0284C7" strokeWidth="2.5" />
              <line x1="140" y1="18" x2="140" y2="128" stroke="#DC2626" strokeWidth="2.5" />
              <polyline points="140,61 154,61 154,75" fill="none" stroke="#0F172A" strokeWidth="1.8" />
              <text x="235" y="65" fontSize="13" fontWeight="700" fill="#0284C7">{visual.labelA}</text>
              <text x="148" y="28" fontSize="13" fontWeight="700" fill="#DC2626">{visual.labelB}</text>
            </>
          ) : (
            <>
              <line x1="40" y1="45" x2="240" y2="45" stroke="#0284C7" strokeWidth="2.5" />
              <line x1="40" y1="95" x2="240" y2="95" stroke="#059669" strokeWidth="2.5" />
              <text x="235" y="36" fontSize="13" fontWeight="700" fill="#0284C7">{visual.labelA}</text>
              <text x="235" y="86" fontSize="13" fontWeight="700" fill="#059669">{visual.labelB}</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'rectangle_area') {
    return (
      <div className={`w-full ${maxWidthClass} mx-auto bg-slate-50 border border-slate-200 rounded-xl p-3`}>
        <svg viewBox="0 0 300 155" className="w-full h-auto" role="img" aria-label="Hình chữ nhật">
          <rect x="45" y="25" width="190" height="95" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          <text x="140" y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A" className="font-math">
            {visual.width} {visual.unit}
          </text>
          <text x="248" y="76" fontSize="12" fontWeight="700" fill="#0F172A" className="font-math">
            {visual.height} {visual.unit}
          </text>
        </svg>
      </div>
    );
  }

  return null;
};
