---
title: 'lrl-toolkit: language models for languages the big ones forget'
summary: The large language models know English well and most languages badly. This open toolkit takes a language from raw text to a working chat model, and keeps a record of whose text it used.
period: '2026'
status: Active
role: Author
tags:
- Python
- Language models
- Low-resource languages
- QLoRA
- Data ethics
- Open source
order: 12
updated: 2026-12-27
links:
- label: Code
  href: https://github.com/jwilliamsresearch/lrl-toolkit
- label: Try it on Colab
  href: https://colab.research.google.com/github/jwilliamsresearch/lrl-toolkit/blob/main/notebooks/lrl_colab.ipynb
metrics:
- value: '33'
  label: Languages set up
  note: Celtic, African, Asian and Kurdish languages among them.
- value: 8x
  label: What Tibetan costs next to English
  note: The same text takes a model 13,824 pieces in Tibetan and 1,635 in English.
- value: About 2 hours
  label: To train a Welsh model
  note: On a free graphics card from Google Colab.
- value: '10'
  label: Sources of text
  note: Each recorded with its licence.
steps:
- title: Gather and clean
  body: It collects open text, removes repeats, checks it really is in that language and blanks out personal details.
- title: Teach it the alphabet
  body: A model that rarely saw a script cuts it into tiny pieces. The toolkit learns better ones.
- title: Teach it to talk
  body: It trains on the text, then on conversations. Native speakers can check those first.
- title: Test and share
  body: Each model comes with a report card listing its sources and its limits.
stack:
- group: Training
  items:
  - PyTorch
  - Transformers
  - PEFT
  - TRL
  - QLoRA
- group: Base models
  items:
  - Qwen
  - Llama
  - Gemma
  - Aya
  - BLOOMZ
  - SmolLM2
  - XLM-R
- group: Translation
  items:
  - NLLB-200
  - M2M-100
  - OPUS-MT
  - MADLAD-400
- group: Tools
  items:
  - Streamlit dashboard
  - YAML project files
  - GGUF export
related:
- label: 'AI4SAW: AI for Slavery and War'
  href: /work/ai4saw
  note: Project, a language model reading conflict reports
outcomes:
- title: From nothing to a chat model
  body: One settings file for each language, and it can stop and pick up where it left off.
- title: Runs on ordinary hardware
  body: It fits a home graphics card or a free one online.
- title: Won't cut corners on rights
  body: It refuses to export a model while the licence of any source is unknown.
---

## The research
A language model reads text in pieces. In English a piece is often a whole word. In Tibetan it may be a fragment of a letter. The letters above show what that costs: the same text, the Universal Declaration of Human Rights, takes over eight times as many pieces in Tibetan as in English. A model can read less of it at once, and training on it costs more.

The toolkit deals with that by teaching the model new pieces from the language's own text, and only then training it. All the steps are repeatable, so results for different languages can be compared.

It takes a view on ethics as well. Many of these languages belong to small or indigenous communities. The toolkit follows the CARE principles for indigenous data, and has a step where native speakers can accept, correct or reject what will be used.

It doesn't try to build a model from nothing. That takes more text than most languages have, and more money than most of their speakers can raise. It starts from an open model that already knows many languages and teaches it one more. There are 21 to start from. It has been tried on real text in Welsh and in Kurmanji Kurdish.

Conversations are the hardest part, because for most languages there are hardly any to learn from. The toolkit translates open ones, or has an open model write new ones, and marks them for a speaker to check.

## In practice
Anyone starting this for their own language ends up rebuilding the same plumbing. The toolkit does it once. A university, a language board or a small company can start from a single settings file and a free graphics card.

The licence tracking matters commercially. Every source is recorded, and nothing is exported until they are all known. Training data is written only by open models, because the big paid services don't allow theirs to be used that way. So you can say what your model was built from.

It is open source under the Apache 2.0 licence.

You don't have to be a programmer for all of it. A dashboard in the browser sets up a project, runs each stage, shows the report cards, holds the queue of sentences waiting to be checked and lets you talk to the finished model. The Welsh example runs from start to finish in a free online notebook and saves as it goes, so a lost connection doesn't mean starting again.

I designed it and wrote it, including the rules on whose text may be used.

## What it does not do
It is an early version. Testing is still fairly basic, with wider tests to come. A model trained on very little text, or on translated text, can be confidently wrong. The toolkit can't prevent that, only make it easier to see.
