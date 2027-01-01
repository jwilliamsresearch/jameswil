---
title: "Turning the Netherlands into Nottingham: when the best answer isn't worth the wait"
date: 2026-12-30
tags: [Algorithms, Optimisation, Dataviz]
project: anythingpoi
draft: false
---

The model on [my home page](/) starts as the Netherlands, built from 12,290
hexagons, and ends as Nottingham, built from the same ones. Somebody has to
decide which piece of the one becomes which piece of the other.

Do it at random and you get static. The average tile crosses 58 tile widths, and
no two neighbours arrive together. What the eye wants is for the country to move
as a sheet, so tiles that start side by side should finish side by side.

This is the assignment problem, and it has an exact solution. Here it is beside
two cheaper ways:

| Method | Time | Average trip | Neighbours still touching | Worst split |
|---|---:|---:|---:|---:|
| Random | none | 57.6 tiles | 0% | 116 tiles |
| Halving | 0.2 s | 18.8 | 60% | 33 |
| Halving, then swaps | 32 s | 18.1 | 66% | 6 |
| Exact | 7 min | 17.7 | 71% | 5 |

Halving cuts both shapes in two along the longer side, sends each half to its
counterpart, and repeats until one tile is left. It takes a fifth of a second and
its average trip is within 6% of the best possible. Go by that number and you
would stop there.

The last column says otherwise. Two tiles that touched in the Netherlands can
land 33 apart, because they sat on either side of an early cut. On screen that
is a tear, and a tear is the one thing everybody sees. The average hides it.

So the second step lets pairs of tiles trade places whenever the trade makes the
trips shorter, 30,000 rounds of it. The average barely moves. The worst split
falls from 33 tiles to 6. That is the version on the home page.

The exact answer is better on every count but time, and by too little to wait
seven minutes for whenever the model changes. It was still worth running once.
Without it I would only know that the swaps helped, not that there was almost
nothing left to gain.

*Distances are in tile widths. The exact method minimises the squared trip, which
is also what the swaps reduce. The pairing is choreography, not geography: a tile
covers about 3 km² of the Netherlands and a few hundred square metres of
Nottingham, and nothing links the two.*
