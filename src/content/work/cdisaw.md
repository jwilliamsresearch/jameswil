---
title: 'CDISAW: 53 datasets on slavery and war, in one place'
summary: Records of slavery in war are spread across dozens of databases that were never meant to work together. CDISAW joins 53 of them, 23.5 million records, so researchers can ask one question of all of them and cite the answer.
period: 2026 to present
status: Active
role: Lead developer
tags:
- PostGIS
- FastAPI
- Elasticsearch
- H3
- Docker
- Ontology
- Open data
featured: true
order: 0
updated: 2026-08-04
logo: ../../assets/work/cdisaw/logo.png
links:
- label: Publication
  href: https://www.researchgate.net/publication/410789220_On_the_Absence_of_Information_in_Slavery_and_Conflict_Corpora
metrics:
- value: 23.5M
  label: Records linked
  note: 2.5 million on slavery, 6.3 million on conflict and 14.8 million that give context.
- value: '53'
  label: Datasets joined
  note: From live feeds and spreadsheets to court archives.
- value: '30'
  label: Researchers it was built for
  note: They can look things up for themselves instead of asking a developer.
- value: 244,538
  label: People, groups and states named
  note: Each tied to the events it appears in.
steps:
- title: Start with the question
  body: Choose a kind of slavery and a kind of conflict from a grid of 110 combinations, each with its definition.
- title: Narrow it down
  body: Then set the dates, the places and the people involved.
- title: See it several ways
  body: The same results open as a map, a list, a timeline, a network or a table.
- title: Cite it
  body: Save a search and it gets a permanent code. Anyone can put the code in a paper, or open it and see the same search.
outcomes:
- title: Hours of matching, done once
  body: Sources used to be reconciled by hand for each new question. Now it happens once, when a dataset is added.
- title: New sources without new code
  body: A dataset is added by describing it. Seven kinds of source are supported.
- title: Searches that can be checked
  body: Research papers can cite their data. With CDISAW they can also cite exactly what was asked of it.
stack:
- group: API and services
  items:
  - FastAPI
  - asyncpg
  - Python 3.12
  - nginx
- group: Data
  items:
  - PostgreSQL 16
  - PostGIS
  - Elasticsearch 8.13
  - Redis 7
  - MinIO
- group: Spatial
  items:
  - Uber H3 resolutions 0 to 15
  - geometry(Point, 4326)
  - ST_Within
  - MapLibre GL
- group: Ingestion
  items:
  - REST
  - CSV
  - GeoJSON
  - SQLite
  - Shapefile
  - OGC WFS
  - SPARQL
- group: Matching
  items:
  - pg_trgm fuzzy search
  - Wikidata QIDs
  - ACLED actor IDs
  - ICTY case references
- group: Deployment
  items:
  - Docker Compose v2
  - 8 containers across query and ingestion clusters
sponsors:
- name: Leverhulme Centre for Research on Slavery in War
  role: Host centre
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/cdisaw/slaveryinwar.png
- name: Rights Lab
  role: Host lab
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/cdisaw/rightslab.png
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/cdisaw/uniOfNottingham.png
- name: King's College London
  role: Partner
  href: https://www.kcl.ac.uk/
  logo: ../../assets/work/cdisaw/kcl.png
funding: Designed for the Forecasting strand of the Leverhulme Centre for Research on Slavery in War, Rights Lab, University of Nottingham.
---

## The research
People who study slavery in war work with conflict databases, tribunal records, surveys and archives. Each was built by a different field, with its own words, dates and maps. Comparing forced labour across several civil wars meant matching them by hand, then starting again for the next question.

CDISAW makes a claim about how that should work. Most systems ask where and when first. This one asks what kind of slavery, in what kind of conflict, because that is the question the field is really asking. Everything else narrows it.

It keeps the doubt, too. A record known only to the year is never shown as if it were known to the day, and every row says which dataset it came from. What is *missing* from these records is a study of its own, in our preprint [On the Absence of Information in Slavery and Conflict Corpora](https://www.researchgate.net/publication/410789220_On_the_Absence_of_Information_in_Slavery_and_Conflict_Corpora).

## In practice
I was lead developer, for the Leverhulme Centre for Research on Slavery in War at the University of Nottingham's Rights Lab, with King's College London.

This is the job many organisations have and put off: years of data in dozens of formats that don't agree, and people who need answers from it. I designed the shared structure, wrote the loading, matching and search, and built the interface. It holds 23.5 million records and more than 40 million links between events and the people in them.

It saves the time of two groups. Researchers stop waiting for somebody to write a query, and developers stop writing the same one again. The same design would suit insurance claims, public health records or asset registers.

## What it does not do
It doesn't settle arguments about what counts as slavery or as civil war. It shows which choice was made so people can disagree with it. And it can only show what was written down. A place with no records may have had no slavery, but more likely nobody recorded it.
