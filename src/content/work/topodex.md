---
title: 'Topodex: working out which place a document means'
summary: A report names a village. A dozen villages share the name. Ordinary tools pick the most famous one. Topodex reads the rest of the report first, compares nine open sources and shows why it chose.
period: '2026'
status: Complete
role: Author and lead developer
tags:
- Python
- NLP
- Geocoding
- Nominatim
- Pleiades
- OpenHistoricalMap
- GeoAI
featured: true
order: 1
updated: 2026-12-31
links:
- label: Publication
  href: https://www.researchgate.net/publication/410789220_On_the_Absence_of_Information_in_Slavery_and_Conflict_Corpora
metrics:
- value: 894M+
  label: Place names Topodex draws on
  note: Added up across its nine sources, which often hold the same place under different spellings.
- value: '9'
  label: Open sources, no paid ones
  note: OpenStreetMap, GeoNames, Wikidata, Overture and five more, including one for the ancient world.
- value: '7'
  label: Things weighed for each match
  note: Such as the kind of place, the country and how near it is to others in the report.
- value: '6'
  label: Ways it can go wrong, each with a name
  note: So a doubtful match is flagged and not hidden.
steps:
- title: Read the report
  body: What kind of place is this likely to be? Which other places are named? What year is it?
- title: Ask nine sources
  body: Each suggests places the name could mean.
- title: Weigh them up
  body: Seven things count towards the score. If a famous namesake is likely to get in the way, fame counts for less.
- title: Check the whole report
  body: Once every name is placed, Topodex looks for any that don't belong with the rest. That catches mistakes that look fine on their own.
outcomes:
- title: Small places stop losing to big ones
  body: Camps, detention sites and villages are the places that matter in this work, and the ones other tools lose to the nearest city.
- title: An answer you can question
  body: Each match comes with the runners-up, the score for each part and any warnings.
- title: Nothing to pay for
  body: It's a Python library that uses only open sources, with no paid service behind it.
stack:
- group: Library
  items:
  - Python
  - rapidfuzz
  - LLM disambiguation profiling
  - ACLED adapter
- group: Gazetteers
  items:
  - Nominatim
  - GeoNames
  - Wikidata SPARQL
  - OSM Overpass
  - OpenHistoricalMap
- group: Specialist sources
  items:
  - NGA GEOnet Names Server
  - Overture Maps
  - Pleiades
  - Who's on First
- group: Scoring
  items:
  - Seven-component weighted rerank
  - Corroboration bonus
  - Risk-adaptive weight budget
  - Bayesian personalised ranking
- group: Validation
  items:
  - Spatial coherence scoring
  - Outlier detection
  - LLM contradiction review
  - Six-mode failure taxonomy
- group: Evaluation
  items:
  - Mean reciprocal rank
  - Precision@k
  - Failure mode recall
  - Ablation over scoring components
sponsors:
- name: Leverhulme Centre for Research on Slavery in War
  role: Host centre
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/topodex/slaveryinwar.png
- name: Rights Lab
  role: Host lab
  href: https://www.nottingham.ac.uk/research/beacons-of-excellence/rights-lab/
  logo: ../../assets/work/topodex/rightslab.png
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/topodex/uniOfNottingham.png
- name: King's College London
  role: Partner
  href: https://www.kcl.ac.uk/
  logo: ../../assets/work/topodex/kcl.png
funding: Topodex was developed as part of the Leverhulme Centre for Research on Slavery in War, University of Nottingham, in partnership with King's College London. Funded as part of a Research Fellowship in Slavery and War.
related:
- label: 'CDISAW: a queryable data infrastructure for slavery and armed conflict'
  href: /work/cdisaw
  note: Project
- label: 'GEON: an LLM-native format for representing places as meaning'
  href: /work/geon
  note: Project
---

## The research
A place name is not a location. Between the two lie several decisions: which country, what size of place, what year. Ordinary tools make them silently and favour the best-known place. In a report on a war, that can put a detention camp in the wrong country.

These mistakes follow patterns, so I named them. There are six, including a famous place winning over the right one, a town that didn't exist yet and a spelling that drifted between alphabets. With names they can be detected, counted and argued about.

The idea behind Topodex is that the report already holds the evidence. The other places it names narrow down the region. Its date rules out some candidates. So the report is read before anything is looked up, and checked as a whole at the end.

So far it has been tested on 42 names from twelve conflicts, taken from tribunal judgments, aid reports and event records. That is enough to show the problem, and not yet enough for strong claims.

## In practice
I wrote it for the Leverhulme Centre for Research on Slavery in War, where the reports are about people and a wrong location can mislead a court or a policy.

The same problem turns up in ordinary business. Insurers, news archives, delivery firms and public bodies all hold text full of place names that somebody has to put on a map. A wrong match costs money, and it goes unnoticed, because it looks just like a right one.

Topodex is built to be checked. It shows its reasons, says when it is unsure and learns from corrections. It uses only open data, so there is no charge per lookup and nothing private has to leave the building.

## What it does not do
If no open source has the place, Topodex can't find it, and coverage is thinnest where this work is needed most. It relies on a language model to read the report, and that can be wrong too. Its estimate that 20 to 30 corrections are enough to adapt to a new conflict comes from simulation, not from use.
