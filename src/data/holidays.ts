/**
 * What happens on the opening page, and when, by the reader's own clock. The first match wins.
 * Put ?on=2027-02-06 after the address to see any day.
 */
export type Scene = 'newyear' | 'eid' | 'lunar' | 'canada' | 'halloween' | 'bonfire' | 'gis' | 'earth' | 'walk' | 'ramadan' | 'snow';
export interface Holiday { scene: Scene; greeting?: string }

// These follow the moon, so they are listed. The first two are the first day of the month, and can fall a day either side where the moon is watched for.
// Browsers can work out the Chinese calendar themselves, but get 2027 and 2030 a day wrong.
const MOON: Record<'ramadan' | 'fitr' | 'adha' | 'lunar', string[]> = {
  ramadan: ['2027-02-08', '2028-01-28', '2029-01-16', '2030-01-05', '2030-12-26'],
  fitr: ['2027-03-09', '2028-02-26', '2029-02-14', '2030-02-04', '2031-01-24'],
  adha: ['2027-05-16', '2028-05-05', '2029-04-24', '2030-04-13'],
  lunar: ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11'],
};

export function holidayOn(now: Date): Holiday | undefined {
  const y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate(), today = Date.UTC(y, m - 1, d) / 864e5;
  const since = (day: string) => today - Date.parse(day) / 864e5, within = (list: string[], days: number) => list.some((s) => since(s) >= 0 && since(s) < days);
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return { scene: 'newyear', greeting: 'Happy New Year!' };
  if (within(MOON.fitr, 3) || within(MOON.adha, 3)) return { scene: 'eid', greeting: 'Eid Mubarak' };
  if (within(MOON.lunar, 2)) return { scene: 'lunar', greeting: 'Happy Lunar New Year!' };
  // Friday to Sunday, around the first Saturday of May
  const off = { 5: 1, 6: 0, 0: -1 }[now.getDay()], saturday = new Date(y, m - 1, d + (off ?? 0)); if (off !== undefined && saturday.getMonth() === 4 && saturday.getDate() < 8) return { scene: 'walk', greeting: 'It’s Jane’s Walk weekend' };
  if (m === 4 && d === 22) return { scene: 'earth', greeting: 'Happy Earth Day!' };
  if (m === 7 && d === 1) return { scene: 'canada', greeting: 'Happy Canada Day!' };
  // the whole week before, as it is the best one
  if (m === 10 && d >= 25) return { scene: 'halloween', greeting: 'Happy Halloween!' };
  if (m === 11 && d === 5) return { scene: 'bonfire', greeting: 'Happy Bonfire Night!' };
  // the third Wednesday of November
  if (m === 11 && now.getDay() === 3 && d > 14 && d < 22) return { scene: 'gis', greeting: 'Happy GIS Day!' };
  if (MOON.ramadan.some((s, i) => since(s) >= 0 && today < Date.parse(MOON.fitr[i]) / 864e5)) return { scene: 'ramadan', greeting: 'Ramadan Mubarak' };
  if (m === 12) return { scene: 'snow' };
}

/** The moon at a moment: how much of it is lit, 0 to 1, and whether it is growing. Good to about 1%. From Meeus, Astronomical Algorithms, chapter 48. */
export function moonAt(now: Date) {
  const T = (now.getTime() / 864e5 + 2440587.5 - 2451545) / 36525, sin = (a: number) => Math.sin((a * Math.PI) / 180);
  const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T;
  const i = 180 - D - 6.289 * sin(N) + 2.1 * sin(M) - 1.274 * sin(2 * D - N) - .658 * sin(2 * D) - .214 * sin(2 * N) - .11 * sin(D);
  return { lit: (1 + Math.cos((i * Math.PI) / 180)) / 2, growing: ((D % 360) + 360) % 360 < 180 };
}
