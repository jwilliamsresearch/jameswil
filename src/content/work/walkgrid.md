---
title: 'WalkGrid: a walk planner that asks what you enjoy'
summary: Most route planners look for the shortest way. WalkGrid looks for the walk most worth taking, by scoring a city on 49 things people notice, from parks and listed buildings to street lights and air quality.
period: 2020 to 2024
status: Active
role: Lead developer and researcher
tags:
- H3
- PostGIS
- OSRM
- LLM
- Spatial similarity
- Active travel
- HCI
featured: false
order: 5
updated: 2026-08-04
logo: ../../assets/work/walkgrid/logo.png
links:
- label: Thesis
  href: /publications/williams2025-thesis
metrics:
- value: '49'
  label: Things scored in every part of the city
  note: Paths, parks, water, history, crime, lighting, air quality, cafés and more, all on one scale.
- value: '329'
  label: People surveyed
  note: About how they walk and which apps they use, before any of it was built.
- value: '2'
  label: Studies of people using it
  note: One with sliders, then one where you describe the walk in your own words.
- value: 4 years
  label: From first question to working system
  note: Funded by the EPSRC and Ordnance Survey.
steps:
- title: Score the whole city
  body: Nottingham is divided into hexagons about 150 m across. Each is scored on 49 things, using data from Ordnance Survey, the council, the police, air quality monitors and OpenStreetMap.
- title: Say what you like
  body: Weigh what matters to you, pick a place you already enjoy, or describe the walk in a sentence. A language model turns the sentence into weights and shows them, so you can put it right.
- title: Find places like that
  body: Two places with similar scores should feel similar. WalkGrid compares every hexagon within reach with what you asked for.
- title: Draw a real walk
  body: It joins the best matches into a route on real paths, from A to B or round in a loop back to your door.
outcomes:
- title: A working system, not only a thesis
  body: The database, the scoring, the route planner and the interface all run, and the pictures here are of it running.
- title: The studies changed the design
  body: The first showed that the scoring matched how people think about places, but that 49 sliders were too many. So the next version lets you describe the walk instead.
- title: It led to more
  body: The Leisure Walking Systems Working Group and a method for scoring any city on how walkable it is both follow from this work.
stack:
- group: Languages
  items:
  - Python
  - JavaScript
  - SQL
- group: Spatial
  items:
  - Uber H3 resolution 10
  - PostGIS
  - ST_DWithin geodesic filtering
  - Leaflet
- group: Routing
  items:
  - OSRM (Open Source Routing Machine)
  - OpenStreetMap pedestrian network
- group: Similarity
  items:
  - Cosine
  - Euclidean
  - Manhattan
  - weighted min-max normalisation
- group: Language models
  items:
  - Google Gemini API
  - intent recognition
  - weight inference
- group: Evaluation
  items:
  - Think-aloud protocol
  - interaction logging
  - NASA-TLX
  - SUS
  - semi-structured interviews
sponsors:
- name: Engineering and Physical Sciences Research Council
  role: Funder, grant EP/S023305/1
  href: https://www.ukri.org/councils/epsrc/
  logo: ../../assets/work/walkgrid/ukri.png
- name: Ordnance Survey
  role: Funder and data provider
  href: https://www.ordnancesurvey.co.uk/
  logo: ../../assets/work/walkgrid/ordnanceSurvey.png
- name: Horizon Centre for Doctoral Training
  role: Host programme
  href: https://www.horizon.ac.uk/
  logo: ../../assets/work/walkgrid/horizonCDT.png
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/walkgrid/uniOfNottingham.png
funding: This work was supported by the Engineering and Physical Sciences Research Council [grant number EP/S023305/1] and by Ordnance Survey.
related:
- label: A Framework for Curating Personalised Leisure Walking Experiences
  href: /publications/williams2025-thesis
  note: PhD thesis, 2025
- label: Towards a Framework for Personalising Leisure Walking Route Recommendations
  href: /publications/williams2024
  note: Conference paper, 2024
- label: An Emerging Conceptual Model for Curating Engaging Leisure Walking Recommendations
  href: /publications/williams2022b
  note: LBS, 2022
- label: 'Context for Leisure Walking Routes: A Vision for a Spatial-Platial Approach'
  href: /publications/williams2022
  note: SDSS, 2022
- label: Survey of Leisure Walking Behaviours and Activity Tracking Use
  href: /publications/williams2021
  note: LBS, 2021
- label: Emerging Platial Narratives and Themes from a Leisure Walking Study
  href: /publications/williams2023b
  note: PLATIAL'23
- label: 'WalkGIS: Exploring Platial Analysis of Leisure Walks via Linked Video Narratives'
  href: /publications/williams2023
  note: GISRUK, 2023
- label: Multi-Resolution H3 Walkability Surfaces
  href: /publications/williams2026-hwsframework
  note: Conference paper, 2026
- label: Leisure Walking Systems Working Group
  href: /work/lwswg
  note: Project
team:
- name: Dr James Pinchin
  affiliation: University of Nottingham
- name: Dr Adrian Hazzard
  affiliation: University of Nottingham
- name: Dr Gary Priestnall
  affiliation: University of Nottingham
- name: Prof. Sarah Sharples
  affiliation: University of Nottingham
- name: Dr Andrea Ballatore
  affiliation: King's College London
- name: Dr Stefano Cavazzi
  affiliation: Ordnance Survey
- name: Lee Newton
  affiliation: Ordnance Survey
---

## The research
Two kilometres beside a main road and two kilometres through a park are the same to a route planner. To a person they are not alike at all. My PhD asked what makes a walk worth taking, and whether a computer could plan for it.

I began with people. A [survey of 329 responses](/publications/williams2021) covered how people walk and what they use to track it. Then I recorded people [thinking aloud as they walked](/publications/williams2023b), and interviewed experts. From those I built a [framework for recommending walks](/publications/williams2024), and WalkGrid to test it.

The main finding is that people know what they want but don't think in lists of features. They say "somewhere green" or "not too busy". Comparing places by how alike they are fits that well. Asking people to set 49 sliders does not. Letting them say it in their own words, and showing how the words were understood, closed most of that gap.

The full account is in my thesis, [A Framework for Curating Personalised Leisure Walking Experiences](/publications/williams2025-thesis).

## In practice
Ordnance Survey part-funded the work and supplied data, and two of its staff were on the project team. The EPSRC funded the rest through the Horizon Centre for Doctoral Training.

I built all of it: the database, the scoring, the search, the route planner and the interface. The same parts would suit a council deciding where paths need work, a tourist board, a health programme that prescribes walking, or a property site that wants to say what a street is like to live on.

Every score has a name and every weight can be seen, so you can always ask why a walk was suggested and get an answer. New measures, such as noise or shade, can be added without rebuilding it.

## What it does not do
It covers one city. A new one needs its own data gathered first. It can't measure quiet, beauty or feeling safe directly, so it uses stand-ins such as lighting and road density, and those are not the same thing. It knows how hilly an area is but not where the kerbs drop, so it can't promise a step-free walk. And a planner that sends people to the nicest places can pass by the ones that most need attention.
