// Tidies a description that a seller pasted as one block ("...sentences • bullet • bullet Size: 9 x 9 cm Care: wipe... Dimensions: ...")
// into: intro sentences, highlight bullets, and labelled facts (Size, Care, Materials, ...).
const LABELS = 'Size|Dimensions?|Care(?: instructions)?|Materials?|Weight|Packaging|Colou?rs?|Capacity|Finish';
export type ParsedDescription = { intro: string; bullets: string[]; facts: Record<string, string> };
const canon = (l: string) => { const k = l.toLowerCase(); return k.startsWith('dim') ? 'dimensions' : k.startsWith('care') ? 'care' : k.startsWith('material') ? 'materials' : k.startsWith('colo') ? 'colour' : k; };

export function parseDescription(raw: string): ParsedDescription {
  const text = (raw ?? '').replace(/\r/g, '').trim(); const facts: Record<string, string> = {};
  // 1. facts: everything from the first "Label:" onward (only if it is followed by more labels or short values)
  const labelRe = new RegExp(`(?:^|[\\s.•·-])(${LABELS})\\s*:\\s*`, 'gi'); const hits: { i: number; end: number; label: string }[] = []; let m: RegExpExecArray | null;
  while ((m = labelRe.exec(text))) hits.push({ i: m.index + m[0].search(/\S/), end: m.index + m[0].length, label: m[1] });
  let body = text;
  if (hits.length) {
    body = text.slice(0, hits[0].i).trim();
    hits.forEach((h, k) => { const v = text.slice(h.end, hits[k + 1]?.i ?? text.length).trim().replace(/[.\s]+$/, ''); const key = canon(h.label); if (v && !facts[key]) facts[key] = v; });
  }
  // 2. bullets: split on • (or lines starting with - / *)
  const parts = body.split(/\s*[•·]\s*|\n\s*[-*]\s+/).map(s => s.trim()).filter(Boolean);
  const intro = (parts.length > 1 || /[•·]/.test(body) ? parts[0] ?? '' : body).trim();
  const bullets = parts.length > 1 ? parts.slice(1).map(b => b.replace(/[.\s]+$/, '')) : [];
  return { intro: intro.replace(/\s+/g, ' '), bullets, facts };
}
