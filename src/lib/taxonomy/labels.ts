const CJK = /[⺀-鿿豈-﫿＀-￯　-〿]/;

/** Approximate advance width of `text` in ems; errs wide, so a label never runs past its room. */
export function emWidth(text: string, italic = false): number {
  let w = 0;
  for (const ch of text) {
    if (CJK.test(ch)) w += 1;
    else if (ch === " ") w += 0.28;
    else if (/[A-Z]/.test(ch)) w += 0.68;
    else if (/[a-z0-9]/.test(ch)) w += 0.52;
    else w += 0.45;
  }
  return italic ? w * 0.95 : w;
}
