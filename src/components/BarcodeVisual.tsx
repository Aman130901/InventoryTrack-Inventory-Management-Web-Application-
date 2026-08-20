import React from 'react';

interface BarcodeVisualProps {
  code?: string;
  height?: number;
  color?: string;
  className?: string;
  showText?: boolean;
}

export const BarcodeVisual: React.FC<BarcodeVisualProps> = ({
  code = 'INV-TRACK-2026',
  height = 18,
  color = 'currentColor',
  className = '',
  showText = false,
}) => {
  // Generate deterministic bar pattern based on code
  const bars = React.useMemo(() => {
    let hash = 0;
    for (let i = 0; i < code.length; i++) {
      hash = (hash << 5) - hash + code.charCodeAt(i);
      hash |= 0;
    }
    const seed = Math.abs(hash);
    const pattern: { heightPct: number; width: number }[] = [];
    const heights = [35, 55, 75, 90, 100, 65, 80, 45, 100, 70, 85, 50, 95];

    for (let i = 0; i < 14; i++) {
      const h = heights[(seed + i * 3) % heights.length];
      const w = ((seed + i) % 3 === 0) ? 3 : 2;
      pattern.push({ heightPct: h, width: w });
    }
    return pattern;
  }, [code]);

  return (
    <div className={`inline-flex flex-col items-center gap-1 ${className}`}>
      <div 
        className="flex items-end gap-[2px]" 
        style={{ height: `${height}px`, color }}
        title={`Barcode: ${code}`}
      >
        {bars?.map((bar, idx) => (
          <span
            key={idx}
            className="block rounded-t-[1px] transition-all"
            style={{
              height: `${bar.heightPct}%`,
              width: `${bar.width}px`,
              backgroundColor: color === 'currentColor' ? 'currentColor' : color,
            }}
          />
        ))}
      </div>
      {showText && (
        <span className="font-mono text-[10px] tracking-widest text-[#8A93A3] uppercase">
          {code}
        </span>
      )}
    </div>
  );
};
