---
title: 'OS³: a security lab you are allowed to break'
summary: OS³, short for Open Source Security Studio, teaches cyber security by letting you attack real pages and then showing the same attack fail. All of it runs inside your browser, in a private copy only you can reach.
period: 2025 to 2026
status: Active
role: Author
tags:
- Cyber security
- Teaching
- OWASP
- Flask
- Python
- WebAssembly
- Open source
order: 15
updated: 2026-12-30
links:
- label: Open the lab
  href: https://jwilliamsresearch.github.io/os3-security-studio/lab/
- label: About the platform
  href: https://jwilliamsresearch.github.io/os3-security-studio/
- label: Code
  href: https://github.com/jwilliamsresearch/os3-security-studio
metrics:
- value: '17'
  label: Labs
  note: Twelve on the web and five on networks.
- value: '11'
  label: Labs in two versions
  note: One you can break, and one that stops the same attack.
- value: '0'
  label: Servers to attack
  note: Every visitor's copy runs in their own browser tab.
- value: 20 to 25
  label: Students in each class
  note: It was the lab for my second-year Cyber Security module.
steps:
- title: Break it
  body: Open the unsafe version of a page and attack it. Type one line into a search box, and it lists every user with their password hash.
- title: See why
  body: The line of code that let you in is printed beside the page, with other attacks to try.
- title: Try the safe one
  body: Open the second version and type the same thing. This time it is only words, and nothing comes back.
- title: Compare the two
  body: The fix is often one line. Seeing both side by side is the point of the whole platform.
stack:
- group: Platform
  items:
  - Python
  - Flask
  - SQLite
  - Bootstrap
- group: In the browser
  items:
  - Pyodide
  - WebAssembly
  - Service workers
related:
- label: Cyber Security
  href: /teaching/cmu540
  note: Module, second year, where it was used
- label: Teaching web development when writing the code is the cheap part
  href: /notes/teaching-web-development-when-code-is-free
  note: Note, on why reading code matters more than typing it
outcomes:
- title: Used in class
  body: It was the lab for my Cyber Security module at Birmingham Newman University, which follows the OWASP Top 10 week by week.
- title: Now open to anyone
  body: There is nothing to install and no account to make. A class can start from a link.
- title: Free to reuse
  body: The code is MIT and the teaching material is CC BY 4.0, so other lecturers can take it and change it.
---

## The teaching
A student can read that a search box should never trust what is typed into it, agree, and forget. It is different when they type eleven characters and watch a page give up its users. After that, the one-line fix means something.

So most of the labs come in pairs. One version of the page is broken in a way real websites are broken, and the other is mended. The student attacks both with the same words. The model above shows that moment, with the three practice accounts that come with the platform.

The labs follow the OWASP Top 10, the list the industry uses for the most serious weaknesses in web software. They cover broken access control, weak encryption, injection, scripts planted in comments, forged requests, unsafe uploads, missing logs and servers tricked into fetching their own secrets. Five more cover networks: how a connection is overheard, how ports are scanned, how names are looked up, how a firewall decides, and how to spot an attack in the traffic.

The public copy was held back while I taught with it. Some parts were left broken, and mending them was work we did in class. The version online now is the full one.

## In practice
Software that is broken on purpose is hard to put online. One of the labs really does run whatever code it is given. On an ordinary server, the first visitor could take over the machine, and every visitor would see what the last one left behind.

So there is no server. When you open the lab, your browser downloads Python and the whole platform, about 16 MB, and runs it in that one tab. The attacks are real, but the only thing they can reach is your own copy. Close the tab and it is gone. The lab about tricking a server into fetching private addresses has a small pretend network of its own, so it has something to find.

It costs nothing to host, it can't be used to attack anyone else, and a whole class can open it at once without getting in each other's way. The same approach would suit any training where people need to make mistakes safely.

I designed the platform, wrote the labs and the teaching around them, and built the browser version. Before it went out, a script opened all 60 pages and tried the main attacks on it.

## What it does not do
It is an introduction, for first and second years or for anyone starting out. The network labs are simulations that teach the ideas, so students still need Wireshark and Nmap afterwards. Some buttons in the forensics cases only explain what a real tool would do. It sets no marks and doesn't check answers, so it works best with a lecturer or a worksheet beside it.
