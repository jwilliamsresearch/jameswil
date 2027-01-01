---
title: 'GEON: a way to write down what a place is like'
summary: Map files say where a place is, in long lists of coordinates. GEON is a short text format that says what a place is for, how it feels and what is around it, so that people and language models can both read it.
period: 2024 to 2026
status: Complete
role: Author and lead developer
tags:
- Open format
- GeoAI
- LLM
- Python
- Rust
- TypeScript
- Semantic data
featured: false
order: 8
updated: 2026-12-31
logo: ../../assets/work/geon/logo.png
links:
- label: Read the paper
  href: /assets/papers/Williams2026GEON.pdf
- label: Visit the site
  href: https://jwilliamsresearch.github.io/GEON/
- label: Specification
  href: https://jwilliamsresearch.github.io/GEON/spec.html
- label: Code
  href: https://github.com/jwilliamsresearch/GEON
metrics:
- value: 25%
  label: Fewer pieces to read
  note: Than GeoJSON in its usual layout, across 11 real places. GeoJSON squeezed onto one line is smaller still.
- value: '3'
  label: Languages it works in
  note: Python, Rust and JavaScript, each able to read and write it.
- value: '3'
  label: Lines at the least
  note: A name, a type and a location. Everything else is optional.
- value: Open
  label: Licence
  note: The code is MIT and the specification is CC BY 4.0.
steps:
- title: Name the place
  body: Say what it is called, what type of place it is and where it is. That is already a valid file.
- title: Say what it is for
  body: A market square might be for civic gathering, events and trade. A land use code can't say that.
- title: Say how it feels
  body: Open or enclosed, noisy or quiet, how safe, and whether that changes after dark.
- title: Link it to others
  body: What is inside it, beside it and in view. Then turn it back into GeoJSON for any mapping software.
outcomes:
- title: A public specification
  body: Version 0.1 came out in February 2026, with a paper on why it is needed. The text was revised in December.
- title: Tools to go with it
  body: A map that writes GEON from OpenStreetMap, a form for people who don't code, and an extension for VS Code.
- title: Works with what you have
  body: It converts to and from GeoJSON, so nobody has to replace anything.
stack:
- group: Implementations
  items:
  - geon-py (Python)
  - geon-rs (Rust)
  - geon-js (JavaScript and TypeScript)
- group: Capabilities
  items:
  - Parsing
  - Programmatic generation
  - Schema validation
  - Bidirectional GeoJSON conversion
- group: Tooling
  items:
  - VS Code extension (geon-vscode)
  - GEON Builder
  - GEON Explorer
  - GEON Checker
- group: Foundations
  items:
  - Environmental psychology
  - Space syntax
  - Urban design theory
  - OpenStreetMap
- group: Licensing
  items:
  - Specification CC BY 4.0
  - Code MIT
  - Version 0.1.1, December 2026
sponsors:
- name: Birmingham Newman University
  role: Affiliation
  href: https://www.newman.ac.uk/
  logo: ../../assets/work/geon/birminghamNewman.png
- name: University of Nottingham
  role: Affiliation
  href: https://www.nottingham.ac.uk/
  logo: ../../assets/work/geon/uniOfNottingham.png
funding: GEON was developed across affiliations with Birmingham Newman University and the University of Nottingham. No external funding was received.
related:
- label: 'Geospatial Experience-Oriented Notation (GEON): A Semantic Format for LLM-Native Spatial Intelligence'
  href: /publications/williams2026-geon
  note: Preprint, 2026
- label: 'WalkGrid: personalising urban walking through environmental similarity'
  href: /work/walkgrid
  note: Project
- label: 'PlaceCrafter: Curating Urban Functional Regions through Platial Clustering of OpenStreetMap Points of Interest'
  href: /publications/williams2025-place-crafter
  note: OSMScience, 2025
- label: 'PlaceAgents: Multi-Stop Pedestrian Itineraries as Platial Flows on Urban Networks'
  href: /publications/williams2025-place-agents
  note: SDSS, 2025
- label: 'Context for Leisure Walking Routes: A Vision for a Spatial-Platial Approach'
  href: /publications/williams2022
  note: SDSS, 2022
---

## The research
Give a language model a list of coordinates and it can't tell you if the place is lively or bleak. Map formats were made for drawing shapes, and they do that well. But more and more questions about places are now put to language models, and there was no format made for that.

GEON treats a place as something with a purpose, a character and neighbours. Its words for how a place feels come from environmental psychology and urban design, where such things have been studied for decades without ever reaching a data file.

The idea came from [WalkGrid](/work/walkgrid), where all 49 scores had to live in table columns because there was nowhere to say what they meant. The paper is [Geospatial Experience-Oriented Notation](/publications/williams2026-geon).

It works in both directions. A model can read a GEON file about an underused street, and it can write one back that describes how the street might be changed. The suggestion is then something a person can read, argue with and edit, and software can check that it is valid.

## In practice
Language models charge by the piece and can only read so much at once. Across [11 real places](https://jwilliamsresearch.github.io/GEON/examples.html), GEON takes 25% fewer pieces than GeoJSON laid out in the usual way. The saving is mostly brackets, quotes and spaces that carry no meaning. Squeeze the GeoJSON onto one line and it wins: GEON is then 15% longer. So size alone is no reason to choose it. The reason is that a person can read, write and check the same file the model sees.

That matters to anyone building an assistant that has to know about places, in travel, property, planning or logistics. It also helps people. A local historian can write a GEON file by hand, because it reads like notes and not like code.

I wrote the specification and all three libraries, and gave them away under open licences. There was no outside funding.

It is meant to sit beside the usual formats and not replace them. GeoJSON is still the right choice for drawing shapes or storing them in a database. GEON is for the point where somebody, or something, has to reason about the place. Files convert both ways, so a team can try it on one part of a project and go back if it doesn't help.

## What it does not do
How a place feels depends on who is asked, so GEON records an observation and not a fact. Good descriptions need somebody who knows the place, and that is slow. And nobody has yet measured whether models reason better with it, so I call it a proposal and not a standard.

I completed GEON in February 2026, and came back in December to tidy it up before support ended. Version 0.1.1 is the last one. I made it during research roles at the University of Nottingham that have now ended. The site, specification and code stay online and free to use, with no further updates or support.
