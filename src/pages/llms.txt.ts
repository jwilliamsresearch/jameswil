import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { ORIGIN, SITE } from '../consts';
import { absoluteUrl } from '../lib/paths';
import { ABSENCE } from '../data/chapters';
import { publications } from '../lib/publications';

/**
 * A plain text map of the site for language models, following the llms.txt
 * convention. Everything here is generated, so it cannot drift from the pages.
 */
export async function GET(context: APIContext) {
  const origin = (context.site ?? new URL(ORIGIN)).origin;
  const url = (path: string) => absoluteUrl(origin, path);

  const [projects, teaching] = await Promise.all([
    getCollection('work', ({ data }) => !data.draft),
    getCollection('teaching', ({ data }) => !data.draft),
  ]);

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `${SITE.name} works as ${SITE.roles.slice(0, -1).join(', ')} and ${SITE.roles.at(-1)}, based in ${SITE.location.region}, ${SITE.location.country}. Contact: ${SITE.email}`,
    '',
    '## Pages',
    '',
    `- [Home](${url('/')}): overview and selected work.`,
    `- [Walklines](${url('/work#walking')}): PhD research on what makes a walk worth taking, with WalkGrid, WalkGIS and PlaceCrafter.`,
    `- [Slavery and war](${url('/work#slavery-and-war')}): data and tools for research on slavery in armed conflict, with CDISAW, Topodex and AnythingPOI.`,
    `- [Geospatial work](${url('/work#geospatial')}): PARM-X, GEON, spatial reasoning in language models, and health geography.`,
    `- [About](${url('/about')}): background, appointments and education.`,
    `- [Work](${url('/work')}): geospatial data platforms, pipelines and research systems.`,
    `- [Publications](${url('/publications')}): full publication list with abstracts and PDFs.`,
    `- [Teaching](${url('/teaching')}): courses, workshops and supervision.`,
    `- [Services](${url('/services')}): geospatial development, web platforms and software, interactive maps, AI model training, research software, and courses in AI and computing, in Toronto or remote.`,
    `- [Notes](${url('/notes')}): short pieces on the decisions behind the work.`,
    `- [Contact](${url('/contact')}): how to get in touch.`,
    '',
    '## Publications',
    '',
  ];

  for (const pub of publications) {
    const venue = pub.venue ? `, ${pub.venue}` : '';
    const doi = pub.doi ? `, DOI ${pub.doi}` : '';
    lines.push(
      `- [${pub.title}](${url(`/publications/${pub.slug}`)}): ${pub.kind}, ${pub.year}${venue}${doi}. Authors: ${pub.authors.map((a) => a.full).join(', ')}.`,
    );
  }

  lines.push(`- [${ABSENCE.title}](${ABSENCE.href}): ${ABSENCE.kind}, ${ABSENCE.year}.`);
  lines.push('', '## Work', '');
  for (const project of projects) {
    lines.push(`- [${project.data.title}](${url(`/work/${project.id}`)}): ${project.data.summary}`);
  }

  lines.push('', '## Teaching', '');
  const listCourse = (course: (typeof teaching)[number]) =>
    lines.push(`- [${course.data.title}](${url(`/teaching/${course.id}`)}): ${course.data.summary}`);
  teaching.filter((course) => course.data.status === 'Delivered').forEach(listCourse);

  lines.push('', '## Modules prepared, not taught', '');
  teaching.filter((course) => course.data.status === 'Prepared').forEach(listCourse);

  lines.push(
    '',
    '## Optional',
    '',
    `- [RSS feed](${url('/rss.xml')})`,
    `- [Sitemap](${url('/sitemap-index.xml')})`,
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
