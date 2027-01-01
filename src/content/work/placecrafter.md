---
title: 'PlaceCrafter: finding the areas a city really uses'
summary: A city's official districts are rarely the ones people use. PlaceCrafter finds the real ones from what is on the streets, in a web browser, and tells you how far to believe each one.
period: '2025'
status: Complete
role: Author and lead developer
tags:
- TypeScript
- React
- Leaflet
- Turf.js
- D3.js
- OpenStreetMap
- Overpass
- Clustering
featured: false
order: 4
updated: 2026-08-05
logo: ../../assets/work/placecrafter/logo.png
links:
- label: Paper (OSMScience 2025)
  href: /publications/williams2025-place-crafter
- label: DOI
  href: https://doi.org/10.5281/zenodo.21008770
- label: Source
  href: https://github.com/jwilliamsresearch/PlaceCrafter
metrics:
- value: '18'
  label: Areas found in Nottingham
  note: From 534 historic, tourist, leisure and natural places.
- value: '0.83'
  label: How well they hold together
  note: The silhouette score for those areas, where 1 is perfect.
- value: '186'
  label: Kinds of place to choose from
  note: In 29 groups, using the names OpenStreetMap already uses.
- value: '3'
  label: Ways to group them
  note: For compact areas, irregular ones and areas inside other areas.
steps:
- title: Choose what matters
  body: Pick the kinds of place you care about. The data comes live from OpenStreetMap for wherever the map is showing.
- title: Group them
  body: Choose one of three methods and change its settings. The areas redraw as you do.
- title: Check them
  body: Each area comes with scores for how tightly packed it is, how well it holds together and whether the pattern could be chance.
- title: Take them away
  body: Save the places and areas as a spreadsheet or a map file.
outcomes:
- title: Peer reviewed
  body: Published at OSMScience 2025 in Manila, with Gary Priestnall of the University of Nottingham.
- title: Open and repeatable
  body: The code is public, and the Nottingham example can be run again from the paper.
- title: No mapping software needed
  body: A job that usually needs specialist software and somebody who knows it now opens in a browser tab.
stack:
- group: Application
  items:
  - TypeScript
  - React
  - Vite
- group: Mapping
  items:
  - Leaflet
  - Turf.js
  - D3.js
- group: Data
  items:
  - Overpass API
  - OpenStreetMap Map Features schema
- group: Analysis
  items:
  - K-Means
  - DBSCAN
  - Hierarchical clustering
  - Moran's I
  - Silhouette score
  - Nearest neighbour index
team:
- name: James Williams
  affiliation: Birmingham Newman University
- name: Gary Priestnall
  affiliation: University of Nottingham
related:
- label: 'PlaceCrafter: Curating Urban Functional Regions through Platial Clustering of OpenStreetMap Points of Interest'
  href: /publications/williams2025-place-crafter
  note: Conference paper, 2025
- label: AnythingPOI
  href: /work/anythingpoi
  note: Project, the POI dataset at national scale
- label: WalkGIS
  href: /work/walkgis
  note: Project, where the subjective side of place is captured
---

## The research
Ask people where the Lace Market starts and you'll get several answers, none of them on an official map. Researchers call these places *platial*: they come from how people use a city and not from how it was divided up. The question was whether they could be found in open data, and tested.

PlaceCrafter groups the places people visit and then checks its own answer. That second part is the contribution. Any grouping method will draw convincing shapes, whether or not they mean anything. Here each area has a nearest neighbour index, a silhouette score and Moran's I beside it, so a weak one can be thrown out.

In Nottingham it found 18 areas from 534 places, with a silhouette score of 0.83 and a Moran's I of 0.68. The paper is [PlaceCrafter: Curating Urban Functional Regions through Platial Clustering](/publications/williams2025-place-crafter).

The choice of method is left open for a reason. A tight shopping quarter, a strip along a river and a district with smaller ones inside it are different shapes, and no single method finds all three. A tool that quietly picks one has already decided what the city looks like. Here you choose, see the result change and can say why you chose it.

## In practice
It answers questions people pay for. Where does the visitor district really end? Which streets work as one high street? Where would a new café be among its own kind, and where would it stand alone?

There is nothing to install and no data to buy. You move the map to a town, choose what you're interested in and have an answer in the same sitting, then take it away as a spreadsheet or map file. That makes it useful to planners, tourism teams and retailers without a mapping department.

I designed it and led the development.

The scores are what make it safe to use in a report. Anybody can draw a ring on a map and call it a quarter. With these beside it, a planner can show that a boundary has something behind it, or find out early that it hasn't. And because the data and the code are both open, somebody who disagrees can run it again with their own settings.

## What it does not do
It knows where the museums are, not what the area feels like at eleven at night. OpenStreetMap records shops and sights better than everyday places, so the areas lean that way too. And it shows a city as it is now, with no history yet.
