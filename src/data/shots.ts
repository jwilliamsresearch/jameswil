/** Screenshots of each project in use, in the order they are shown. All were taken from the running software at 1920 by 1080. */
export interface Shot { src: ImageMetadata; alt: string; say: string; name: string; dark?: boolean; phone?: boolean; /** A film to play, with the picture as its cover. */ film?: string }
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/software/**/*.{webp,png}', { eager: true });
const list = (id: string, name: string, dark: boolean, shots: [string, string, string][]): Shot[] => shots.flatMap(([file, alt, say]) => { const f = files[`../assets/software/${id}/${file}.webp`]; return f ? [{ src: f.default, alt, say, name, dark }] : []; });
/** Films, shown first on a project's page. Each plays only when it is asked to, from where it already lives. */
export const FILMS: Record<string, Shot & { film: string; length: string; made: string }> = {
};
export const SHOTS: Record<string, Shot[]> = {
  walkgrid: list('walkgrid', 'WalkGrid', false, [
    ['walkgrid-route', 'WalkGrid with a circular walk of seven stops drawn round central Nottingham, its settings on the left and cards for paths, rivers, parks and play areas along the bottom.', 'A 4.8 km loop through Nottingham. The cards along the bottom say how much paths, rivers and parks should count.'],
    ['walkgrid-values', 'WalkGrid with one hexagon picked out and a table of its values on the left.', 'Choose any part of the city and WalkGrid shows every value behind its score.'],
  ]),
  placecrafter: list('placecrafter', 'PlaceCrafter', false, [
    ['placecrafter-regions', 'PlaceCrafter with central London divided into five coloured regions, and chips for each kind of place on the left.', 'Five regions of central London, found from 1,757 historic, tourist and leisure places.'],
    ['placecrafter-stats', 'PlaceCrafter with export buttons and figures for the points in view beside the map.', 'It measures how the places cluster, and exports the points and the regions.'],
    ['placecrafter-analysis', 'PlaceCrafter with sliders for the number of clusters and the search radius.', 'The method, the number of regions and the radius can all be changed, and the map answers.'],
  ]),
  cdisaw: list('cdisaw', 'CDISAW', false, [
    ['cdisaw-events', 'A table of battles from the year 86 onwards, with place, country and dataset for each.', 'One open dataset, the Historical Conflict Event Dataset: 8,230 battles and massacres from the year 86 onwards.'],
    ['cdisaw-map', 'A world map with a small mark for each event, thickest across Europe.', 'The same events on a map, grouped into small hexagons.'],
    ['cdisaw-step2', 'A timeline from 86 to 2025 above a grid of named wars and periods.', 'A search is built in steps. This one sets the years, by dates or by named war.'],
  ]),
  topodex: list('topodex', 'Topodex', true, [
    ['topodex-results', 'Topodex with its ranked answers for Trnopolje on the left and a map of north-west Bosnia on the right.', 'Topodex places Trnopolje beside Prijedor in Bosnia, by combining three sources. It is 81% sure and shows the runners-up.'],
    ['topodex-input', 'Topodex with the name Trnopolje, a sentence of context and the year 1992 filled in.', 'You give it a name, the sentence it came from and a year. All three help it choose.'],
  ]),
  anythingpoi: list('anythingpoi', 'AnythingPOI', false, [
    ['anythingpoi-nl', 'A map of the Netherlands covered in small coloured dots, one for each place, with filters beside it.', 'Selected POIs in the Netherlands, coloured by group.'],
    ['anythingpoi-zoom', 'Shops and cafés as coloured dots on the streets of Amsterdam.', 'Closer in, each dot is one place.'],
  ]),
  'parm-x': list('parm-x', 'PARM-X', true, [
    ['parmx-present', 'PARM-X with a wall of illustrated scenes of Nottingham to choose from.', 'The presenter’s view: scenes ready to project on to the model.'],
    ['parmx-live', 'PARM-X with a street map of Nottingham, a red frame round the area that is projected, and drawing tools beside it.', 'Drawing live. The red frame is the part of the map that lands on the model.'],
    ['parmx-rest', 'PARM-X listing folders of map services that can be added as layers.', 'Layers come straight from the council’s map services, from files or from OpenStreetMap.'],
  ]),
  geon: list('geon', 'GEON Explorer', false, [
    ['geon-map', 'GEON Explorer with places marked round Nottingham Castle and the GEON text for one of them beside the map.', 'Click a place on the map and GEON writes it out as a few lines of text.'],
    ['geon-tokens', 'GEON Explorer comparing the length of the same place in GEON and in GeoJSON.', 'The same place in GEON and in GeoJSON, with the length of each.'],
  ]),
  lwswg: list('lwswg', 'Leisure Walking Systems Working Group', false, [
    ['lwswg-checklist', 'The Planning Checklist guide, with sections for the design and development phases.', 'The planning checklist, for anyone designing a walking app.'],
    ['lwswg-place', 'The Designing for Place guide, with principles and design ideas at the side.', 'One of the guides: how to design for places, as well as routes.'],
  ]),
  'lrl-toolkit': list('lrl-toolkit', 'lrl-toolkit', false, [
    ['lrl-wizard', 'The lrl-toolkit dashboard with choices for language, base model and computer, and the project file they produce.', 'Pick a language, a model to start from and the computer you have. It writes the project file.'],
    ['lrl-run', 'The lrl-toolkit dashboard showing which stages of a Welsh project have run.', 'A small Welsh project part of the way through.'],
  ]),
  ai4saw: list('ai4saw', 'AI4SAW', true, [
    ['ai4saw-ner', 'A terminal listing the people, groups and places a language model found in two sentences.', 'A small language model on my own server, picking out the people, groups and places in two sentences. It missed one person, which is why somebody checks. Every name is made up.'],
    ['ai4saw-help', 'A terminal listing the commands AI4SAW offers.', 'What it can do, from reading documents to finding where two sources disagree.'],
  ]),
  os3: list('os3', 'OS³', false, [
    ['os3-sql', 'The unsafe SQL injection lab, with an attack typed into its search box and password hashes listed below.', 'The unsafe page. One line in the search box and it lists every password hash.'],
    ['os3-sql-secure', 'The safe version of the same lab, with the same text typed in and no users found.', 'The safe page, given the same line. It looks for a user with that name and finds nobody.'],
    ['os3-firewall', 'A list of firewall rules, each allowing or denying traffic between two networks.', 'A firewall set up from one of the ready-made networks, ready to be tested.'],
    ['os3-forensics', 'A malware case with a timeline, a network map and a checklist half done.', 'Working through a case: which computer was infected, and what it was talking to. The addresses are made up.'],
    ['os3-mitm', 'Four ways to get between two computers, from a rogue Wi-Fi hotspot to BGP hijacking.', 'Choosing how to get between two people who are talking.'],
  ]),
  walkgis: list('walkgis', 'WalkGIS', false, [
    ['walkgis', 'WalkGIS with a video, a map, a transcript and soft-edged places for the same walk side by side.', 'An example walk. The video, the words and the map move together, and the coloured dots are places sprayed on as somebody talks. The comments are made up, and the video is my 3D model of Nottingham.'],
    ['walkgis-analysis', 'WalkGIS with its tools for marking places open.', 'Marking a place with soft edges and tying it to what was said there.'],
  ]),
};
