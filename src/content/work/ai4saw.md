---
title: 'AI4SAW: a language model that reads conflict reports and shows its evidence'
summary: The evidence on slavery in war is mostly in writing. AI4SAW has a language model do the first reading, pull out who did what to whom, and link it all into one graph. Every link keeps the words it came from.
period: '2026'
status: Archived
role: Author and lead developer
tags:
- Python
- Language models
- Information extraction
- Knowledge graphs
- Agents
- Ollama
- LangGraph
order: 3
updated: 2026-12-31
links: []
metrics:
- value: '7'
  label: Kinds of name it looks for
  note: People, organisations, groups, places, facilities such as camps, events, and laws and treaties.
- value: '7'
  label: Kinds of abuse it recognises
  note: Forced labour, trafficking, sexual violence, detention, displacement, killing and siege.
- value: '3'
  label: Readings of every passage
  note: For the names, for what happened, and for the kind of abuse.
- value: '0'
  label: Documents that have to leave your computer
  note: It runs on open models, on your own machine.
steps:
- title: Read
  body: PDFs, web pages and Word files are cut into passages. Nothing goes in until its licence is recorded.
- title: Pull out what happened
  body: The model finds the names, then who did what to whom, where and when. It must quote the words that say so.
- title: Work out who is who
  body: One armed group can have four names in four reports. They are merged, and every name is kept.
- title: Ask questions
  body: An agent searches the documents and the graph, step by step, and cites its sources.
outcomes:
- title: Finds where sources disagree
  body: Claims about the same place or people are compared, and contradictions are listed. In this field a contradiction is often the finding.
- title: Finds where nobody is writing
  body: Heavy fighting and very few reports is a silence worth looking into.
stack:
- group: Language models
  items:
  - Ollama
  - Any open model
  - OpenRouter
  - Hugging Face
- group: Extraction
  items:
  - LangChain
  - Pydantic
  - Versioned YAML prompts
- group: Graph and agent
  items:
  - NetworkX
  - LangGraph
  - Louvain communities
  - Gephi
- group: Search
  items:
  - ChromaDB
  - Embeddings
  - Cross-encoder re-ranking
- group: Sources
  items:
  - ReliefWeb
  - GDELT
  - OpenAlex
  - Semantic Scholar
  - arXiv
  - Internet Archive
  - UN Digital Library
- group: Checking
  items:
  - Hand-labelled test passages
  - RAGAS
  - A model as judge
  - MCP server for Claude Desktop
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
related:
- label: On the Absence of Information in Slavery and Conflict Corpora
  href: https://www.researchgate.net/publication/410789220_On_the_Absence_of_Information_in_Slavery_and_Conflict_Corpora
  note: Preprint, 2026
- label: 'Topodex: contextual geocoding for conflict and human rights corpora'
  href: /work/topodex
  note: Project, for placing what AI4SAW finds
- label: 'CDISAW: a queryable data infrastructure for slavery and armed conflict'
  href: /work/cdisaw
  note: Project, the datasets beside the documents
---

## The research
Datasets count events. The evidence behind them is in reports, court records and news, and reading all of it by hand is slow. The camp or commander mentioned only once is the easiest thing to miss.

The question is whether a language model can do the first reading without making things up. AI4SAW's answer is to make it prove everything. Every link must quote its passage. The model says how sure it is, and is given examples if it is unsure. Contradictions are listed and not smoothed over.

The graph also knows about time. You can ask who commanded whom on a given day, not only who was ever connected. It works alongside [CDISAW](/work/cdisaw), which holds the datasets, and [Topodex](/work/topodex), which places the names on a map.

It also looks for what isn't there. If the graph says a place saw heavy fighting and the documents hardly mention it, that is listed as a silence. It can then search six free sources, among them the UN Digital Library and the Internet Archive, for papers that might fill the gap. A researcher can look down the list before anything is downloaded.

Testing it honestly is part of the work. Its output is scored against passages labelled by hand, and a second model can act as judge where there are no labels.

## In practice
I designed and built it for the Leverhulme Centre for Research on Slavery in War at the University of Nottingham. It was an internal demo, and is no longer in development.

Plenty of organisations have a room full of documents and one question that runs through all of them: law firms, regulators, insurers, newsrooms. The needs are the same. Get through the reading quickly, keep it private and be able to show where each fact came from.

It runs on open models on your own computer, so confidential papers can stay where they are. An answer comes with its sources, and a person makes the decision.

Changing the model is one line in a settings file. A team can do the bulk of the reading free on its own machine, then try a stronger paid model on the hard passages and compare. What comes out is in ordinary formats: a map file, tables of links and names, and a network that opens in Gephi. It can also be plugged into an assistant such as Claude Desktop, so the documents can be questioned from there.

## What it does not do
A language model can misread, miss a name or invent a link. That is why each link carries its quotation. AI4SAW gives a researcher something to check, not a finding. Smaller models that fit on a laptop are slower and less careful than the big paid ones.
