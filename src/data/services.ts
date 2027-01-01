/** What I can be hired to do. Each has a page of its own in src/pages/services. */
export interface Service { slug: string; name: string; title: string; description: string; card: string; on: string; }
export const SERVICES: Service[] = [
  { slug: 'geospatial-development-toronto', name: 'Geospatial development', title: 'Geospatial development in Toronto', on: '#cfeedd', card: 'Place data, routing, spatial databases, maps and transit models.',
    description: 'Geospatial developer for hire in Toronto or remote, with a PhD in the field: place data, routing, PostGIS, web maps and transit models. Try two live demos.' },
  { slug: 'software-development-toronto', name: 'Web platforms and software', title: 'Web platform and software development in Toronto', on: '#d8e4ff', card: 'Search tools, dashboards, internal systems, APIs and websites.',
    description: 'Software developer for hire in Toronto or remote: web platforms, internal tools, APIs and websites, with rough prices and two live demos you can try.' },
  { slug: 'ai-model-training-toronto', name: 'AI model training', title: 'AI model training in Toronto', on: '#e3dbfb', card: 'Language models trained on your own text, and tested properly.',
    description: 'AI model training in Toronto or remote: open language models fine-tuned on your own text, tested on what they haven’t seen, and run on your own machines.' },
  { slug: 'interactive-maps-toronto', name: 'Interactive maps and data stories', title: 'Interactive maps and data stories in Toronto', on: '#ffd3e0', card: 'Public maps, 3D models and explainers that anybody can use.',
    description: 'Interactive maps and data stories for councils, newsrooms, museums and charities, in Toronto or remote. Turn a 3D model of the city, and watch one map mislead.' },
  { slug: 'research-software-development', name: 'Research software', title: 'Research software development', on: '#fbe5a2', card: 'Tools, databases and analysis for universities and funded projects.',
    description: 'Research software developer with a PhD, in Toronto or remote: databases, analysis tools and text extraction that others can check, cite and run again.' },
  { slug: 'ai-computing-courses-toronto', name: 'Courses and workshops', title: 'AI and computing courses in Toronto', on: '#c9ecf2', card: 'AI, Python, web development, security and GIS, for teams or one person.',
    description: 'AI and computing courses and workshops in Toronto or online: Python, web development, cyber security and GIS, with prices and two lessons you can try now.' },
];
export const serviceOf = (slug: string) => SERVICES.find((s) => s.slug === slug)!;

/** Rough fees for a site that tells people who you are. Canadian dollars, before tax. Anything more is quoted after a talk. */
export const FEES = [
  { size: 'Small', from: 1500, to: 5000, pages: 'One to five pages', body: 'Who you are, what you do, where to find you and how to get in touch. A single page sits at the lower end, and is quick to make.' },
  { size: 'Medium', from: 5000, to: 12000, pages: 'Six to fifteen pages', body: 'A page for each service, news or case studies you can edit yourself, and forms that reach the right person.' },
  { size: 'Large', from: 12000, to: 30000, pages: 'More than fifteen pages', body: 'Many departments or locations, more people to agree, and checks against the WCAG AA accessibility standard.' },
];
/** Looking after a site once it is up. By the month, before tax. */
export const CARE = [
  { size: 'Small', month: 95, body: 'Updates, backups, a check that it is up, and half an hour of changes.' },
  { size: 'Medium', month: 250, body: 'The same, with two hours of changes and a short report.' },
  { size: 'Large', month: 600, body: 'The same, with five hours of changes and an accessibility check every three months.' },
];
/** Teaching. Before tax; the price is for the group and not for each person. */
export const LESSONS = [
  { size: 'One to one', cost: '$95', per: 'an hour', pages: 'Online, or in Toronto', body: 'For a person learning to program, stuck on a project or moving into the field.' },
  { size: 'Half a day', cost: '$1,200', per: 'for the group', pages: 'Three hours, up to 15 people', body: 'One subject, with exercises made for the people in the room.' },
  { size: 'A full day', cost: '$2,200', per: 'for the group', pages: 'Six hours, up to 15 people', body: 'From the idea to something each person has built and can take away.' },
  { size: 'A short course', cost: '$4,500', per: 'for the group', pages: 'Six sessions of two hours, up to 15 people', body: 'A subject taught properly, with work to do between sessions and comments on it.' },
];
