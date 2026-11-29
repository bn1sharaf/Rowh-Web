"use client";

/** A stylised preview of the embroidered name on the mat's fabric colour. Not a photo of the final piece. */
export function EmbroideryPreview({ name, fabric }: { name: string; fabric: string }) {
  const text = name || "اسمها هنا";
  const size = Math.max(34, Math.min(64, 520 / Math.max(4, [...text].length)));
  const dark = isDark(fabric);
  const thread = dark ? "#F3E4EE" : "#6B1F55";
  return (
    <figure className="mt-5">
      <div className="relative mx-auto aspect-[5/4] max-w-[340px]">
        <svg viewBox="0 0 400 320" className="h-full w-full drop-shadow-[0_12px_20px_rgba(54,8,41,.12)]" role="img" aria-label={`معاينة تطريز الاسم ${text}`}>
          <defs>
            <linearGradient id="fab" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={fabric} />
              <stop offset="1" stopColor={fabric} stopOpacity=".88" />
            </linearGradient>
            <filter id="thread"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0" /><feComposite in2="SourceGraphic" operator="in" /><feBlend in="SourceGraphic" mode="multiply" /></filter>
          </defs>
          <path d="M60 320V150a140 140 0 0 1 280 0v170z" fill="url(#fab)" stroke="rgba(0,0,0,.08)" />
          <path d="M80 320V152a120 120 0 0 1 240 0v168" fill="none" stroke={thread} strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="5 4" />
          <g opacity={name ? 1 : 0.35} filter="url(#thread)">
            <text x="200" y="205" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize={size} fill={thread} stroke={thread} strokeWidth=".6" strokeDasharray="2.2 1.2" style={{ direction: "rtl" }}>{text}</text>
          </g>
          <path d="M150 238c18 8 82 8 100 0" fill="none" stroke="#A9864F" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
        </svg>
      </div>
      <figcaption className="mt-1 text-center text-[12px] text-ink-muted">معاينة توضيحية · الخط والموضع النهائيان حسب تصميم السجادة</figcaption>
    </figure>
  );
}

function isDark(hex: string) {
  const h = hex.replace("#", "");
  if (h.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}
