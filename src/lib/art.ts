// A small generated picture for posts that have no cover, so the card views never look bare.
// Deterministic: the same title always gives the same picture. Drawn in the preset's ink and accent.
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) { let s = seed; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function patternArt(seed: string): string {
  const r = rng(hash(seed)), W = 320, H = 200, kind = Math.floor(r() * 5);
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="display:block;width:100%;height:100%"><rect width="${W}" height="${H}" fill="var(--m-desk)"/>`;
  const ink = 'stroke="var(--m-ink)" fill="none"';
  if (kind === 0) for (let i = 0; i < 14; i++) s += `<rect x="${(20 + r() * 90).toFixed(0)}" y="${20 + i * 12}" width="${(120 + r() * 140).toFixed(0)}" height="6" fill="var(--m-ink)" opacity="${r() < 0.3 ? 0.9 : 0.35}"/>`;
  if (kind === 1) { const cx = 120 + r() * 120, cy = 80 + r() * 50; for (let k = 10; k < 190; k += 13) s += `<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${k}" ry="${(k * 0.62).toFixed(0)}" ${ink} stroke-width="1.2" opacity=".8"/>`; }
  if (kind === 2) { const f = 0.02 + r() * 0.03; for (let x = 10; x < W; x += 12) for (let y = 10; y < H; y += 12) { const v = Math.sin(x * f + r() * 0.3) + Math.cos(y * 0.05); if (v > 0.25) s += `<rect x="${x}" y="${y}" width="5" height="5" fill="var(--m-ink)" opacity="${Math.min(1, v).toFixed(2)}"/>`; } }
  if (kind === 3) { for (let i = 0; i < 9; i++) { const x = 20 + i * 33, top = 40 + r() * 100; s += `<path d="M${x} 175 L${x + 16} ${top.toFixed(0)} L${x + 32} 175" ${ink} stroke-width="1.6"/>`; } s += `<circle cx="${(200 + r() * 90).toFixed(0)}" cy="${(30 + r() * 30).toFixed(0)}" r="14" fill="var(--m-accent)" opacity=".85"/>`; }
  if (kind === 4) { for (let i = 0; i < 7; i++) { const h = 90 + r() * 70; s += `<rect x="${36 + i * 38}" y="${(172 - h).toFixed(0)}" width="26" height="${h.toFixed(0)}" ${ink} stroke-width="1.5"/>`; } s += `<line x1="18" y1="173" x2="302" y2="173" stroke="var(--m-ink)" stroke-width="3"/>`; }
  return s + "</svg>";
}
