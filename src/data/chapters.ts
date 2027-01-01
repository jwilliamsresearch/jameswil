/**
 * How the site is divided: which chapter each project and paper belongs to,
 * and the picture and few words a project gets wherever it is listed.
 * The full write-ups are in src/content/work.
 */
import type { ImageMetadata } from 'astro';
import anythingpoi from '../assets/atlas/anythingpoi.webp';
import ai4saw from '../assets/atlas/ai4saw.webp';
import cdisaw from '../assets/atlas/cdisaw.webp';
import geon from '../assets/atlas/geon.webp';
import lrl from '../assets/atlas/lrl-toolkit.webp';
import lwswg from '../assets/atlas/lwswg.webp';
import parmx from '../assets/atlas/parmx.webp';
import placecrafter from '../assets/atlas/placecrafter.webp';
import topodex from '../assets/atlas/topodex.webp';
import walkgis from '../assets/atlas/walkgis-contour.webp';
import walkgrid from '../assets/atlas/walkgrid.webp';

export interface Project {
  /** The name of its file in src/content/work, and its address under /work. */
  id: string;
  name: string;
  blurb: string;
  picture: ImageMetadata;
  alt: string;
  /** Which part of the picture to keep when it is cropped. */
  keep?: string;
}

export interface Chapter {
  title: string;
  href: string;
  about: string;
  projects: Project[];
  /** Addresses under /publications. */
  papers: string[];
}

export const CHAPTERS: Chapter[] = [
  {
    title: 'Walklines',
    href: '/walklines',
    about: 'What makes a walk worth taking? My PhD, and the tools that came out of it.',
    projects: [
      { id: 'walkgrid', name: 'WalkGrid', picture: walkgrid, keep: '75% 50%', alt: 'WalkGrid drawing a circular walk through Nottingham', blurb: 'Pick a place you like. It finds others that feel the same, then draws a walk through them.' },
      { id: 'walkgis', name: 'WalkGIS', picture: walkgis, alt: 'A walk drawn over soft blue contours marking an area with no hard edge', blurb: 'Video, voice and map of one walk, tied together. Places get soft edges, because nobody feels safe at a coordinate.' },
      { id: 'placecrafter', name: 'PlaceCrafter', picture: placecrafter, keep: '80% 50%', alt: "Central London's points of interest grouped into five shaded regions", blurb: 'Finds the districts a city uses, whatever its official boundaries say.' },
      { id: 'lwswg', name: 'Leisure Walking Systems Working Group', picture: lwswg, alt: 'Illustration of people walking, running and walking a dog in a park', blurb: 'I led it. We published more than 25 open guides and a planning checklist.' },
    ],
    papers: ['williams2025-thesis', 'williams2022b', 'williams2022', 'williams2023b', 'williams2026-hwsframework', 'williams2025-place-agents', 'williams2025-place-crafter', 'williams-coordinates', 'williams2021', 'williams2024', 'williams2023'],
  },
  {
    title: 'Slavery and war',
    href: '/slavery-and-war',
    about: 'Data and tools for researchers who study slavery in armed conflict.',
    projects: [
      { id: 'cdisaw', name: 'CDISAW', picture: cdisaw, alt: 'CDISAW showing search results on a world map', blurb: '53 datasets on slavery and armed conflict, brought together so that one question can be asked of all of them, and cited.' },
      { id: 'topodex', name: 'Topodex', picture: topodex, alt: 'Topodex weighing up which Cambridge a document means', blurb: 'Finds the places named in reports and judgments. Camps and detention sites are the ones ordinary tools lose to the nearest big city.' },
      { id: 'ai4saw', name: 'AI4SAW', picture: ai4saw, alt: 'A passage from a conflict report with its names marked by kind, and the relation drawn from it', blurb: 'A language model reads the reports and pulls out who did what to whom, and where. An agent then questions the graph it builds.' },
      { id: 'anythingpoi', name: 'AnythingPOI', picture: anythingpoi, alt: 'Three countries drawn only by their points of interest, glowing on black', blurb: '15.5 million places in six countries, joined from two open maps.' },
    ],
    papers: ['anything-poi2026'],
  },
  {
    title: 'Geospatial',
    href: '/geospatial',
    about: 'Maps, models, formats and language tools for people who have to make decisions about places.',
    projects: [
      { id: 'parm-x', name: 'PARM-X', picture: parmx, keep: '50% 78%', alt: 'A physical relief model of Nottingham lit by a projector, with a control screen in front', blurb: 'Live council data projected onto a physical model of Nottingham, so planners can stand around the city and discuss it.' },
      { id: 'geon', name: 'GEON', picture: geon, keep: '50% 0', alt: 'Nottingham Castle on a map beside its GEON description', blurb: 'An open text format that records what a place is like, as well as where it is.' },
      { id: 'lrl-toolkit', name: 'lrl-toolkit', picture: lrl, alt: 'Bars showing how many more tokens the same text takes in 31 languages than in English', blurb: 'Builds language models for languages with little text online, and keeps track of whose text it is.' },
    ],
    papers: ['williams2026-geon', 'hernandez-nava2026-cable-cars', 'hernandez-nava2026', 'hernandez-nava2025-diabetes', 'kanjo2021'],
  },
];

export const chapterOf = (project: string) =>
  CHAPTERS.find((c) => c.projects.some((p) => p.id === project));

export const chapterOfPaper = (slug: string) => CHAPTERS.find((c) => c.papers.includes(slug));

/**
 * Listed by hand until its authors and venue are known. Then give it an entry in
 * references.bib like the rest, which also gives it a page of its own, and delete this.
 */
export const ABSENCE = {
  title: 'On the Absence of Information in Slavery and Conflict Corpora',
  href: 'https://www.researchgate.net/publication/410789220_On_the_Absence_of_Information_in_Slavery_and_Conflict_Corpora',
  year: 2026,
  kind: 'Preprint',
  about: 'What is missing from the record has a pattern of its own, by place, time and language. The paper sets out a way to find those gaps and measure them, using CDISAW and Topodex.',
};
