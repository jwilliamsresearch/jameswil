/**
 * Where to find the people I have worked with: their own site or staff page if there is one, and otherwise their ORCID record.
 * Each was checked in December 2026. The ORCID records were matched by the papers or the employers they list, not by name alone.
 * Leave a person out if no page can be shown to be theirs.
 */
const PEOPLE: Record<string, string> = {
  'priestnall g': 'https://www.nottingham.ac.uk/geography/people/gary.priestnall',
  'pinchin j': 'https://www.nottingham.ac.uk/engineering/people/james.pinchin',
  'hazzard a': 'https://www.nottingham.ac.uk/computerscience/people/adrian.hazzard',
  'ballatore a': 'https://aballatore.space/',
  'cavazzi s': 'https://orcid.org/0000-0003-3575-0365',
  'sharples s': 'https://www.se.manchester.ac.uk/about/people/leadership/', // moved from Nottingham to Manchester in September 2025
  'kanjo e': 'https://www.ntu.ac.uk/staff-profiles/science-technology/eiman-kanjo',
  'anderez d': 'https://orcid.org/0000-0003-3571-847X',
  'anwar a': 'https://orcid.org/0000-0001-5347-4996',
  'alshami a': 'https://orcid.org/0000-0002-0859-5403',
  'matarivera m': 'https://orcid.org/0000-0001-9714-7137',
  'hernandeznava c': 'https://orcid.org/0000-0002-2417-9020',
  'zagalflores r': 'https://orcid.org/0000-0001-5649-6189',
  'floreshernandez s': 'https://orcid.org/0000-0001-5773-9234',
  'altalabany a': 'https://orcid.org/0000-0001-6610-9429',
};
const plain = (s: string) => s.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
export const personUrl = (family: string, given: string): string | undefined => PEOPLE[`${plain(family)} ${plain(given).charAt(0)}`];
/** The same, from a name as it is written on a project page, such as "Dr Gary Priestnall". */
export const urlForName = (name: string) => { const w = name.replace(/^(Dr|Prof)\.?\s+/, '').split(/\s+/); return personUrl(w.slice(1).join(' '), w[0]); };
