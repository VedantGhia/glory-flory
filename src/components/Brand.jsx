import logo from '../data/logo.json';

// The wordmark rebuilt from its own letter pieces, so it can assemble from
// the deconstructed mark (black capitals "GLO FLO") into "Glory Flory".
// Coordinates are in the wordmark's own pixel space (logo.w x logo.h).
const ORDER = ['G', 'lo1', 'ry1', 'F', 'lo2', 'ry2'];
const pct = (v, total) => `${(v / total) * 100}%`;

function boxStyle(r) {
  return {
    left: pct(r.x, logo.w),
    top: pct(r.y, logo.h),
    width: pct(r.w, logo.w),
    height: pct(r.h, logo.h),
  };
}

export const LOGO_RATIO = logo.h / logo.w;
export const LOGO_PARTS = logo.parts;
export const LOGO_SIZE = { w: logo.w, h: logo.h };

export default function Brand({ assemble = false }) {
  return (
    <span className="brand-mark" data-assemble={assemble ? 'pending' : 'done'} aria-hidden="true">
      {ORDER.map((name) => {
        const part = logo.parts[name];
        return (
          <span key={name} className="brand-part" data-part={name}>
            <img className="brand-gold" src={`logo/gold_${name}.png`} alt="" style={boxStyle(part.gold)} draggable="false" />
            {part.ink && (
              <img className="brand-ink" src={`logo/ink_${name}.png`} alt="" style={boxStyle(part.ink)} draggable="false" />
            )}
          </span>
        );
      })}
    </span>
  );
}
