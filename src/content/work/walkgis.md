---
title: 'WalkGIS: video, voice and map of a walk, tied together'
summary: People wore a camera and talked as they walked. WalkGIS ties the video, their words and the route together, so you can ask where somebody said something as easily as what they said. It cut the analysis of one walk from three weeks to one.
period: 2020 to 2024
status: Complete
role: Lead developer and researcher
tags:
- Leaflet
- Turf.js
- JavaScript
- Platial analysis
- Qualitative GIS
- HCI
featured: false
order: 6
updated: 2026-08-04
logo: ../../assets/work/walkgis/logo.png
links:
- label: Read the paper
  href: /publications/williams2023
metrics:
- value: 3 weeks to 1
  label: To analyse one walk
  note: It took two to three weeks by hand. Most of the matching is now automatic.
- value: '4'
  label: Views that move together
  note: Video, map, transcript and analysis. Move one and the rest follow.
- value: '0'
  label: Files uploaded
  note: Footage of people's own neighbourhoods stays on the researcher's computer.
steps:
- title: Record the walk
  body: The walker wears a camera and says what they notice. That gives video, sound and a GPS track of the same walk.
- title: Tie them together
  body: Move through the video and the marker moves on the map. Click the route and the video jumps to that moment.
- title: Search what was said by place
  body: Every word has a time, and every time has a place. So "where did people mention traffic?" is a question for the map.
- title: Draw places with soft edges
  body: A spray can and shaded bands mark an area without a hard line round it, because nobody feels safe at an exact point.
outcomes:
- title: Weeks saved on every walk
  body: Bringing one walk down to about a week is what made a study of many walks possible.
- title: Published
  body: The tool was presented at GISRUK 2023, and the first findings from the walks at PLATIAL'23.
- title: Private from the start
  body: It runs with no server and no account, which made it easier to ask people to share footage of where they live.
stack:
- group: Mapping
  items:
  - Leaflet
  - Turf.js
  - GeoJSON
- group: Interface
  items:
  - JavaScript
  - HTML5
  - CSS3
  - Bootstrap
  - jQuery
- group: Analysis
  items:
  - Mark.js
  - Select2
  - wordcloud2.js
  - Timestamped transcription
- group: Media
  items:
  - HTML5 media APIs
  - Frame-accurate synchronisation
  - First-person video
  - Think-aloud audio
- group: Architecture
  items:
  - Local-first
  - Client-side spatial analysis
  - No server dependency
  - Standalone web application
sponsors:
- name: Engineering and Physical Sciences Research Council
  role: Funder, grant EP/S023305/1
  href: https://www.ukri.org/councils/epsrc/
  logo: ../../assets/work/walkgis/ukri.png
- name: Ordnance Survey
  role: Funder and data provider
  href: https://www.ordnancesurvey.co.uk/
  logo: ../../assets/work/walkgis/ordnanceSurvey.png
- name: Horizon Centre for Doctoral Training
  role: Host programme
  href: https://www.horizon.ac.uk/
  logo: ../../assets/work/walkgis/horizonCDT.png
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/walkgis/uniOfNottingham.png
funding: This work was supported by the Engineering and Physical Sciences Research Council [grant number EP/S023305/1] and by Ordnance Survey.
team:
- name: Dr James Pinchin
  affiliation: University of Nottingham
- name: Dr Adrian Hazzard
  affiliation: University of Nottingham
- name: Dr Gary Priestnall
  affiliation: University of Nottingham
- name: Dr Stefano Cavazzi
  affiliation: Ordnance Survey
- name: Dr Andrea Ballatore
  affiliation: King's College London
related:
- label: 'WalkGIS: Exploring Platial Analysis of Leisure Walks via Linked Video Narratives'
  href: /publications/williams2023
  note: GISRUK, 2023
- label: Emerging Platial Narratives and Themes from a Leisure Walking Study
  href: /publications/williams2023b
  note: PLATIAL'23
- label: A Framework for Curating Personalised Leisure Walking Experiences
  href: /publications/williams2025-thesis
  note: PhD thesis, 2025
- label: 'WalkGrid: personalising urban walking through environmental similarity'
  href: /work/walkgrid
  note: Project
---

## The research
A GPS track shows where somebody walked. It can't show the underpass that felt unsafe or the view that was worth the climb. That is the part I wanted to study, and there was no good tool for it. Researchers kept a video in one window and a map in another, and matched them by hand.

WalkGIS puts the video, the words and the route on one timeline. Speech becomes something you can map. The method is described in [WalkGIS: Exploring Platial Analysis of Leisure Walks via Linked Video Narratives](/publications/williams2023), and what the walkers said is in [Emerging Platial Narratives and Themes](/publications/williams2023b).

It also takes a position on maps. Mapping software wants a hard line round everything, but people don't think of places that way. The spray can and the shaded bands keep the uncertainty in the picture, so two people can disagree about where the centre of town ends and both still be right.

Tying them together changes what kind of question you can ask. "Where did people talk about traffic?" used to mean watching every video again. Now it is a search, and the answer is a set of points on a map with the footage behind each one.

A week for each walk can't be stretched to a whole city. [WalkGrid](/work/walkgrid) comes at the same question from the other side, by scoring every part of the city first.

## In practice
The gain is time. One walk took two to three weeks to analyse by hand and now takes about one. On a study with many walks, that decides whether it can be done at all.

The same approach suits anyone who records people in places: site visits, street audits, accessibility checks, visitor research, or testing a route before it opens. It runs in a browser from files on your own computer, so there is nothing to host and nothing leaves the building.

It was built during my PhD at the University of Nottingham, funded by the EPSRC and Ordnance Survey.

Privacy decided the design. The footage shows people's own streets and has their voices on it, so the safest place for it is the computer it is already on. That also made it easier to ask people to take part.

I designed the tool, built it and used it for the analysis in my own study.

## What it does not do
A week a walk is still a week, so it suits tens of walks and not thousands. It doesn't settle disagreements between people, on purpose. And because nothing is uploaded, two researchers can't work on the same walk at once without passing files between them.
