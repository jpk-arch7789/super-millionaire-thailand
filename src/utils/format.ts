/** Formats Thai Baht compactly using K and M (e.g., 150000 -> "150K", 1250000 -> "1.25M") */
export function fmtBaht(n: number): string {
  const neg = n < 0;
  const abs = Math.abs(n);
  let str = '';
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    str = `${Number(m.toFixed(2))}M`;
  } else if (abs >= 1_000) {
    const k = abs / 1_000;
    str = `${Number(k.toFixed(1))}K`;
  } else {
    str = `${Math.round(abs)}`;
  }
  return `${neg ? '-' : ''}${str}`;
}

/** Formats full Thai Baht with comma + ฿ for detailed statements */
export function fmtBahtFull(n: number): string {
  return `${Math.round(n).toLocaleString('th-TH')}฿`;
}
