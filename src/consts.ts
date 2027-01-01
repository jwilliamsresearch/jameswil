/**
 * Single source of truth for identity, navigation and SEO defaults.
 * Change it here, it changes everywhere.
 */

/** Origin only, no path. Comes from `site` in astro.config. */
export const ORIGIN = (import.meta.env.SITE ?? 'https://jameswil.com').replace(/\/+$/, '');

/** Where the site is actually served from, base path included. */
const SITE_URL = `${ORIGIN}${(import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '')}`;

/**
 * Afoot's launch. On the day, paste the App Store address into `store`: the date on the Afoot page, in search
 * results and in the feeds becomes the download line, and the page gets a download button.
 */
const store = '';
export const AFOOT = { store, line: store ? 'It is free to download from the App Store.' : 'It comes out in late January 2027 and will be free to download.' };

/** The public CV. Made in /srv/code/cv with `./build.sh public`, then copied to public/. Never use another version here. */
export const CV = '/james-williams-cv.pdf';
/** The short academic one, from `./build.sh academic-short`. */
export const ACADEMIC_CV = '/james-williams-academic-cv.pdf';

export const SITE = {
  url: SITE_URL,
  /** Legal name. Used for SEO, schema and citations, never shortened. */
  name: 'James Williams',
  shortName: 'jameswil.com',
  email: 'james@jameswil.com',
  /** Used word for word on the opening plate. */
  tagline:
    'I research how people know and use places, and build the maps, data and software that come out of it.',
  /** Under the tagline: what a university or a client needs to know first. */
  standing: ['PhD, University of Nottingham.', 'Looking for senior data and geospatial developer roles, in Toronto or remote.'],
  description:
    'James Williams is a geospatial researcher and developer in Ontario, Canada. PhD on walking and place, spatial databases, place data, maps and GIS consulting.',
  roles: ['Geospatial Researcher', 'Geospatial Developer', 'GIS Consultant'],
  location: {
    region: 'Ontario',
    country: 'Canada',
  },
  /** Feeds Person JSON-LD sameAs, the footer and the hero link row. */
  profiles: [
    { label: 'Email', href: 'mailto:james@jameswil.com', sameAs: false },
    { label: 'CV (PDF)', href: CV, sameAs: false },
    { label: 'GitHub', href: 'https://github.com/jwilliamsresearch', sameAs: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jameswil1', sameAs: true },
    { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=tLJFyqUAAAAJ', sameAs: true },
  ],
} as const;
