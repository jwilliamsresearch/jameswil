---
title: "The token tax: why Welsh costs a language model twice what English does"
date: 2026-12-30
tags: [LLM, Low-resource languages, Tokenisation]
project: lrl-toolkit
draft: false
---

Language models read, and bill, by the token. The thirty articles of the
Universal Declaration of Human Rights take Qwen3 1,635 tokens in English and
13,824 in Tibetan, which is 8.5 times as many for the same rights.

The usual explanation is the alphabet. Text is stored as UTF-8, where an
English letter takes one byte and a Tibetan one takes three, and the tokeniser
starts from bytes. That is true, and it isn't enough. I counted the bytes as
well, and they explain 3.5 of Tibetan's 8.5:

| Language | Tokens, against English | Bytes, against English | Bytes per token |
|---|---:|---:|---:|
| Tibetan | 8.5× | 3.5× | 2.2 |
| Khmer | 6.3× | 2.9× | 2.4 |
| Yoruba | 4.1× | 1.7× | 2.2 |
| Welsh | 2.2× | 1.0× | 2.4 |
| Swahili | 2.0× | 1.0× | 2.5 |
| English | 1.0× | 1.0× | 5.3 |

Welsh is the row to look at. It uses the same alphabet as English and the same
number of bytes, and it still costs twice as much.

The last column says why. A tokeniser learns its pieces from whatever text it
was built on, and it was built on a great deal of English. An English token
carries 5.3 bytes, close to a whole word. In 30 of the 31 other languages I
measured, a token carries between 1.8 and 3.3. The exception is Galician, at
3.6, probably because it sits so close to Spanish and Portuguese. The alphabet sets how long
the text is. The vocabulary sets how finely it gets chopped, and there almost
everyone pays.

Yoruba pays a third way. It is written in Latin letters, with accents for tone
and dots under some letters. Strip the marks and the count falls from 6,766 to 3,691. That
is a diagnosis, not a fix, because the marks are what tell one word from
another.

The cost is more than money. A context window that holds a report in English
holds about an eighth of it in Tibetan, and training on the same passage means
working through eight times the tokens. So [lrl-toolkit](/work/lrl-toolkit) teaches the
model new pieces from the language's own text before it trains on anything.

It would catch out a benchmark too. I have written about
[how much a token limit changes a score](/notes/general-capability-does-not-predict-spatial),
and that was all in English. The same limit in Tibetan is an eighth of the room.

*One tokeniser, Qwen3-1.7B-Base, and one legal text, from the
[UDHR in XML](https://efele.net/udhr) project. Translations differ in length, so
read the ratios as rough. Another model's vocabulary would move every row.*
