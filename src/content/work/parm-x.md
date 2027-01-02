---
title: 'PARM-X: live maps on a physical model of Nottingham'
summary: Nottingham has a white 3D model of itself, about two metres across. PARM-X projects live maps on to it, so people can stand around the city and discuss it. A job that took four hours before each planning session now takes minutes.
period: 2025 to 2026
status: Active
role: Lead developer
tags:
- React
- TypeScript
- Leaflet
- Esri
- H3
- Three.js
- Supabase
- PostGIS
featured: true
order: 3
updated: 2026-08-04
logo: ../../assets/work/parm-x/logo.png
links:
- label: See PARM-X
  href: https://jameswil.com/parm-x/
- label: Live app
  href: https://parmx.jameswil.com
- label: Project page
  href: https://www.nottingham.ac.uk/city-as-lab/digital-nottingham-assets/projection-augmented-relief-model-parm.aspx
- label: City as Lab
  href: https://www.greenmeadowsknowledgebank.uk/city-as-lab
metrics:
- value: 4 hours to minutes
  label: To prepare maps for a session
  note: The time now goes into the meeting and not into getting ready for it.
- value: '5'
  label: Ways to bring in data
  note: Including the council's own live map services.
- value: '4'
  label: Screens kept in step
  note: The controls, the model, a wall screen and people's phones.
- value: Open
  label: Source code
  note: Under the MIT licence, and it can be set up for another city.
steps:
- title: Line up the projector
  body: Click the four corners of the model and the picture is bent to fit, so the projector doesn't have to hang straight above.
- title: Bring in the city's data
  body: Choose layers from the council's live map services, or drop in a file.
- title: Run the room
  body: One person works the controls. Whatever they switch on appears on the model straight away.
- title: Let people join in
  body: Visitors scan a code and draw, vote or answer from their phones, and it appears on the model in front of them.
outcomes:
- title: Four hours down to minutes
  body: Maps and 3D displays for executive planning sessions no longer have to be made by hand beforehand.
- title: Used with the public
  body: The model has been on show at Nottingham Central Library as the Living Map.
- title: Easy for others to run
  body: The screens need no server between them. If a window closes, reopen it and it carries on.
stack:
- group: Application
  items:
  - TypeScript
  - React
  - Vite
  - MUI
  - Zustand
- group: Mapping
  items:
  - Leaflet
  - Esri Leaflet
  - Turf.js
  - H3-js
  - shpjs
  - Leaflet.heat
- group: Graphics
  items:
  - Three.js
  - Web Audio API
  - CSS matrix3d homography
  - canvas overlays
- group: Data
  items:
  - Supabase
  - PostgreSQL
  - PostGIS
  - Row Level Security
  - Supabase Realtime
- group: Sources
  items:
  - ArcGIS REST
  - ArcGIS Online
  - OSM Overpass
  - OGC WMS
  - GeoJSON
  - CSV
  - Shapefile
- group: Platform
  items:
  - Vercel
  - serverless token proxy
  - BroadcastChannel API
  - Web Speech Recognition
sponsors:
- name: University of Nottingham
  role: Host institution
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/parm-x/uniOfNottingham.png
- name: Nottingham City Council
  role: Partner and data provider
  href: https://www.nottinghamcity.gov.uk/
  logo: ../../assets/work/parm-x/NCC.png
- name: Ministry of Housing, Communities and Local Government
  role: Funder, PropTech 4 programme
  href: https://www.gov.uk/government/organisations/ministry-of-housing-communities-local-government
  logo: ../../assets/work/parm-x/mhclg.png
funding: This project received funding from the Ministry of Housing, Communities and Local Government (PropTech 4 programme).
team:
- name: Dr Gary Priestnall
  affiliation: University of Nottingham
related:
- label: Projection Augmented Relief Model (PARM)
  href: https://www.nottingham.ac.uk/city-as-lab/digital-nottingham-assets/projection-augmented-relief-model-parm.aspx
  note: Project page, City as Lab
- label: City as Lab collaboration wins award for innovation
  href: https://marketingnottingham.uk/city-as-lab-collaboration-wins-award-for-innovation-offering-digital-vision-of-nottingham/
  note: Programme background
- label: Projection augmented relief models
  href: https://www.rgs.org/about-us/what-is-geography/impact-of-geography/projection-augmented-relief-models
  note: Royal Geographical Society
- label: City as Lab
  href: https://www.greenmeadowsknowledgebank.uk/city-as-lab
  note: Programme
- label: The Living Map on public display at Nottingham Central Library
  href: https://www.instagram.com/p/DaKuDjtAgcs/?img_index=2
  note: Coverage
---

## The research
People who would never read a planning document will lean over a model of their own street and point. The University of Nottingham has studied that for years with its Projection Augmented Relief Models, led by Dr Gary Priestnall, whom I worked with on this.

The question for PARM-X was how to turn a model that shows one prepared thing into one that follows the conversation. That meant solving the parts that usually fail in a real room: a projector that can't hang straight overhead, data that has to be prepared the day before, and an audience that can only watch.

It also makes the model a way to do research *with* people. Answers from their phones are stored with a location, so a public event produces data as well as interest.

## In practice
The work was funded by the Ministry of Housing, Communities and Local Government under its PropTech 4 programme, with Nottingham City Council as partner and data provider. It is part of City as Lab, a partnership that has [won an award for innovation](https://marketingnottingham.uk/city-as-lab-collaboration-wins-award-for-innovation-offering-digital-vision-of-nottingham/).

I was lead developer. The result people notice is time: getting maps ready for an executive planning session went from four hours to minutes. The result I care about is that the session can now change direction. Somebody asks about flooding, and it is on the model before they finish the sentence.

The same software runs a planning meeting and a day in the library. It needs a browser and a projector, and nothing to install. Moving it to another city means changing its boundaries and pointing it at that city's data.

## What it does not do
You have to line the projector up again in each new session, by choice, because a saved setting that no longer fits is worse. The moving crowds are there to show what could happen and are not a forecast. And the ready-made scenes are all about Nottingham, so another city would need its own.
