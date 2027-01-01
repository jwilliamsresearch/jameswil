---
title: 'AnythingPOI: 15.5 million places, joined from two open maps'
summary: There are two big open maps of the world's shops, schools and sights, and they disagree. AnythingPOI joins them, and records why each pair was joined. It covers six countries, and focuses on bricks-and-mortar places.
period: '2026'
status: Complete
role: Author and lead developer
tags:
- OpenStreetMap
- Overture Maps
- Rust
- DuckDB
- GeoParquet
- Open data
featured: true
order: 2
updated: 2026-12-31
logo: ../../assets/work/anythingpoi/logo.png
links:
- label: Explore the map
  href: https://jwilliamsresearch.github.io/anythingpoi/
- label: Zenodo
  href: https://doi.org/10.5281/zenodo.25855846
- label: GitHub
  href: https://github.com/jwilliamsresearch/anythingpoi
metrics:
- value: 15.5M
  label: Places
  note: In Germany, the UK, Canada, Türkiye, Australia and the Netherlands.
- value: 2.1M
  label: Places in both maps
  note: Each join keeps its evidence, so anyone can check it.
- value: 96.4%
  label: Joins right, checked by hand
  note: 189 of the 196 that could be decided, in a random sample of 200 from three countries.
- value: 1 to 10 minutes
  label: To build a country
  note: On one small server with six cores, from public data.
steps:
- title: Take both maps
  body: OpenStreetMap is made by volunteers and careful about location. Overture Maps, backed by large companies, knows far more businesses.
- title: Compare neighbours only
  body: Comparing every place with every other would never finish. Each is compared only with those within 150 m.
- title: Join with evidence
  body: Two records are joined if they're close together and share a phone number, a website, an address or a name. The reason is recorded.
- title: Check
  body: A second program, written separately, checks every file before it's released.
outcomes:
- title: One dataset to cite
  body: Version 1.0 has its own DOI. The first release was used to make the model at the top of this site.
- title: One set of categories
  body: Two very different ways of describing places become one list of 15 groups and 154 kinds.
- title: Careful with people
  body: Mobile numbers, email addresses and sources made up largely of sole traders are left out.
stack:
- group: Program
  items:
  - Rust
  - DuckDB
  - Geofabrik extracts
- group: Joining
  items:
  - Phone, website and address evidence
  - Name similarity
  - 150 m limit
- group: Output
  items:
  - GeoParquet
  - One row for each join, with its evidence
- group: Sources
  items:
  - OpenStreetMap (ODbL)
  - Overture Maps Foundation (CDLA 2.0)
- group: Scale
  items:
  - 15.5M places
  - 154 kinds in 15 groups
sponsors:
- name: Leverhulme Centre for Research on Slavery in War
  role: Host centre
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/anythingpoi/slaveryinwar.png
- name: Rights Lab
  role: Host lab
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/anythingpoi/rightslab.png
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/anythingpoi/uniOfNottingham.png
- name: King's College London
  role: Partner
  href: https://www.kcl.ac.uk/
  logo: ../../assets/work/anythingpoi/kcl.png
funding: AnythingPOI was developed as part of the Leverhulme Centre for Research on Slavery in War, University of Nottingham, in partnership with King's College London. Data © OpenStreetMap contributors (ODbL) and © Overture Maps Foundation (CDLA Permissive 2.0).
related:
- label: AnythingPOI, places in six countries
  href: /publications/anything-poi2026
  note: Dataset, 2026
---

## The research
Two open datasets describe the world's places. One is careful and incomplete. The other is broad and less checked. Anyone who needs both joins them in private, with their own rules, and nobody else can check the result.

The research question is how to join them honestly. It is easy to boast of a high match rate by being loose, and then two different shops on the same street become one. So every join has to rest on evidence, and the evidence is published with it. Between 5 and 21 percent of places are in both maps, depending on the country.

| Country | Places | Found in both |
| --- | --- | --- |
| Germany | 4,827,567 | 18.9% |
| United Kingdom | 4,072,203 | 13.2% |
| Canada | 2,078,138 | 12.4% |
| Türkiye | 1,978,427 | 4.7% |
| Australia | 1,772,188 | 9.8% |
| Netherlands | 761,707 | 20.8% |

The first release, in May 2026, used stricter rules and matched between 1.4 and 3.2 percent. I wrote about it in [a note](/notes/poi-conflation-match-rate).

## In practice
Lists of places are usually bought, under licences that limit what you can do with them. This one is built only from open data, and it says which map each record came from.

It suits choosing a site for a shop, checking an address list, finding areas without a pharmacy or bank, or filling a map in an app. A careful user can keep only the places found in both maps, and a broad one can keep them all.

I designed and built the whole program. The code is public, and the files are available upon request from [Zenodo](https://doi.org/10.5281/zenodo.25855846).

## The final update
I have left the University of Nottingham, where AnythingPOI was built. I returned to the project briefly, to fix some issues and release the final dataset. Version 1.0 is its last release. The data won't be updated, so it will slowly go out of date. The code is open, and anyone is welcome to build on it. Thank you to everybody who used it, and to the OpenStreetMap volunteers and the Overture Maps community, whose work it rests on.

## What it does not do
Version 1.0 was released on 31 December 2026, from OpenStreetMap data of 30 December and Overture Maps release 2026-12-16.0. Places will have opened and closed since. It replaces the first release, from May 2026, which was six datasets that each covered a rectangle around a country. Now each country is cut to its border.

It is cautious, so some places are still listed twice, once from each map. Türkiye is the weakest, as most of its joins rest on names alone. Every place is a single point, even a large park.
