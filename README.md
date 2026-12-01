<p align="center">
  <img src="assets/banner.svg" alt="Data Structure Visualizer — animated banner" width="100%" />
</p>

# MCS101-StructureData

An interactive, animated dashboard that shows **how data structures work**, step by step.
Every operation highlights the matching line of pseudocode, writes a step log, and animates the elements as they move.

**Live demo:** https://fghani27.github.io/MCS101-StructureData/ (active once GitHub Pages is enabled, see below)

| Assignment | Name | NIM |
| --- | --- | --- |
| MCS101 — Topics In Programming | Fajar Abdul Ghani | 20260804022 |

<p align="center">
  <img src="assets/demo.gif" alt="Demo of the visualizer: array insert and search, linked list insert, stack push/pop, queue, BST insert and in-order traversal, graph BFS" width="100%" />
</p>

## What is a data structure?

A **data structure** is a way of storing and organising data in memory so a program can use it efficiently. It decides how values are arranged, how they relate to each other, and which operations (access, search, insert, delete) are cheap and which are expensive.

Think of a library. Books piled on the floor hold the same information as books on numbered shelves, but finding one in the pile takes forever. Numbered shelves work like an **array**, a catalogue sorted by title works like a **tree**, and "related topics" links work like a **graph**. The data is the same, but the structure makes the job fast or slow.

> **Program = Data structures + Algorithms** (Niklaus Wirth)

Data structures come in two families:

- **Linear:** elements form a sequence, and each one has a single previous and next element. Examples: Array, Linked List, Stack, Queue.
- **Non-linear:** elements form a hierarchy or a network, so one element can connect to many. Examples: Tree, Binary Search Tree, Graph.

## Why use data structures?

- **Speed.** The right structure turns a search through 1,000,000 items (up to 1,000,000 steps in an unsorted list) into about 20 steps in a balanced binary search tree.
- **Organisation.** Data gets a shape that matches the real problem: a sequence, a hierarchy or a network.
- **Memory efficiency.** Each structure trades memory for speed in a different way. Choosing well avoids wasted space and expensive copying.
- **Reusable building blocks.** Stacks, queues and graphs are solved problems, so you reuse them instead of reinventing logic for every feature.
- **Scalability.** Code that works for 100 items can collapse at 10 million. Big-O analysis tells you how a structure behaves as data grows.
- **Foundation of algorithms.** Sorting, path finding, scheduling, caching and database indexes are all built on these structures.

## List of data structures

| Structure | Type | How it works | Why it is important | Real-world uses |
| --- | --- | --- | --- | --- |
| **Array** | Linear | Elements sit next to each other in memory and are reached by index | Instant `O(1)` access by position and very cache-friendly, which makes it the default choice for lists of data | Leaderboards, images (2D pixel arrays), spreadsheets, lookup tables, buffers |
| **Linked List** | Linear | Nodes scattered in memory, each holding a value and a pointer to the next node | Inserting or removing only re-wires pointers, so nothing shifts. It is the base for stacks, queues and LRU caches | Music playlists, browser back/forward history, undo history, OS process lists |
| **Stack** | Linear | Last-In, First-Out (LIFO): push and pop only at the top | Remembers things in reverse order, which is what you need to go back or handle nested structures | Undo/redo, the function call stack, bracket matching in compilers, DFS and backtracking |
| **Queue** | Linear | First-In, First-Out (FIFO): enqueue at the rear, dequeue at the front | Processes work fairly in arrival order and buffers work between producers and consumers | Job and task queues, printers, customer support tickets, message brokers (Kafka, RabbitMQ), BFS |
| **Binary Search Tree** | Non-linear | Each node has up to two children, with smaller values on the left and larger values on the right | Keeps data sorted while giving `O(log n)` search, insert and delete. Balanced versions power database indexes | Database indexes (B-trees), ordered maps, phone books, autocomplete, file systems |
| **Graph** | Non-linear | Vertices connected by edges in any pattern, stored as an adjacency list or matrix | Models relationships directly and comes with algorithms like BFS, DFS and Dijkstra | Maps and navigation, social networks, recommendations, package dependencies |

The landing page of the app goes deeper on each one. For every structure it shows why it matters, its strengths and trade-offs, where it is used, and a working JavaScript implementation of a real case:

| Structure | Real-case implementation on the landing page |
| --- | --- |
| Array | Game leaderboard kept sorted with binary search |
| Linked List | Music playlist with add, play next and remove |
| Stack | Undo / redo in a text editor using two stacks |
| Queue | Customer support ticket queue with `O(1)` dequeue |
| Binary Search Tree | Phone book with lookup, sorted listing and range search |
| Graph | Social network with friend suggestions and degrees of separation (BFS) |

## Comparison: access, search, insert and delete

Average time complexity. `n` = number of elements, `V` = vertices, `E` = edges, `deg` = number of neighbours of a vertex.

| Structure | Access | Search | Insert / Add | Delete | Best for |
| --- | --- | --- | --- | --- | --- |
| Array | `O(1)` by index | `O(n)`, or `O(log n)` if sorted | `O(1)`* at end, `O(n)` at start or middle | `O(1)` at end, `O(n)` at start or middle | Fast reads by position, iteration, sorting |
| Linked List | `O(n)` | `O(n)` | `O(1)` at head or tail, `O(n)` in the middle | `O(1)` at head, `O(n)` by value | Frequent inserts and removals, unknown size |
| Stack | `O(1)` top only | `O(n)` | `O(1)` push | `O(1)` pop | Undo, backtracking, nested structures |
| Queue | `O(1)` front only | `O(n)` | `O(1)` enqueue | `O(1)` dequeue | Fair ordering, buffering, BFS |
| Binary Search Tree | `O(log n)` min/max | `O(log n)` balanced, `O(n)` skewed | `O(log n)` | `O(log n)` | Sorted data, range queries, indexes |
| Graph (adjacency list) | `O(deg)` neighbours | `O(V + E)` with BFS/DFS | `O(1)` vertex or edge | `O(deg)` edge, `O(V + E)` vertex | Networks, maps, dependencies |

\* Amortised: the array occasionally has to grow and copy its elements.

**Which one should I use?**

- I need item number k instantly: **Array**
- I add and remove items all the time: **Linked List**
- I need to undo or go back: **Stack**
- I must process things in arrival order: **Queue**
- I need data that stays sorted and searchable: **Binary Search Tree**
- My data is about relationships: **Graph**

## What's inside the app

The landing page explains what data structures are and why they matter. It includes an animated "1 among 1,000,000" search race, a deep-dive tab for each structure with real-case code, a color-coded comparison table and a "which one should I use?" guide. Each structure also has its own interactive visualizer:

| Type | Structure | Animated operations |
| --- | --- | --- |
| Linear | **Array** | insert at index (elements shift into the gap), remove, access by index (with memory address), linear search, bubble sort |
| Linear | **Linked List** | insert at head / tail / position, delete by value, search, with `head`, `prev` and `cur` pointers |
| Linear | **Stack (LIFO)** | push, pop, peek, overflow and underflow |
| Linear | **Queue (FIFO)** | enqueue, dequeue, front |
| Non-linear | **Binary Search Tree** | insert, search, delete (leaf, one child, two children via in-order successor), pre-order, in-order, post-order and level-order traversal |
| Non-linear | **Graph** | BFS, DFS, shortest path (unweighted), add/remove edges and nodes, drag nodes around, live adjacency list, queue/stack view |

### Speed Race: compare two data structures

The **Speed Race** menu (`#race`) puts two structures side by side, for example Linked List vs Queue, or the other way round with the ⇄ swap button. Pick an operation (access by position, search, insert at front, insert at end, delete) and a target position (front, middle, end, random). Both lanes animate the same task one step per tick while a stopwatch times each lane, and the one with fewer steps wins.

Below the race there are two panels:

- **Formula calculation.** For each lane: the exact step formula (for example `steps = p + 1` for a linked list search or `steps = 2(n − p) − 1` for reaching an element in a stack), the values substituted in, `T = steps × t_step` worked out in milliseconds, the measured stopwatch time next to it, and how the step count grows at n = 1,000,000.
- **Real-time calculation.** The same operation runs on real JavaScript implementations with N = 1,000 / 10,000 / 100,000 elements. It is repeated R times and timed with `performance.now()`, then shown as total time, average = total ÷ R, operations per second, and the measured speed-up next to the speed-up the formula predicts.

Other features:

- **Two languages: English and Bahasa Indonesia.** Switch with the `EN` / `ID` toggle in the top bar. The choice is saved in the browser, and Indonesian is picked automatically when the browser language is Indonesian.
- **Dark and light theme.** Dark keeps the original glass look; light uses a white-and-blue palette. Toggle with **Dark** / **Light** in the top bar; the choice is saved in the browser.
- **Speed Race charts.** A live bar chart grows during each race (steps and stopwatch time). Below that, an animated line chart shows how predicted animation time scales with **n** for every operation (access, search, insert, delete).
- Speed slider (0.25x to 3x) that applies to every animation
- Pseudocode panel with the current line highlighted
- Big-O complexity chips for each structure, plus a cheat sheet on the overview page
- Responsive layout that works on desktop and mobile
- No build step and no dependencies: plain HTML, CSS and JavaScript

## Run it locally

Open `index.html` in a browser (double-clicking it works), or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## How GitHub shows it

GitHub never runs JavaScript inside a README, so an interactive page can't play directly on the repository page. There are two ways to show it:

1. **GitHub Pages (the live, interactive app).** This repo includes a workflow, `.github/workflows/pages.yml`, that publishes the site on every push to `main`. Turn it on once:
   1. Open the repository on GitHub and go to **Settings → Pages**.
   2. Under **Build and deployment → Source**, choose **GitHub Actions**.
   3. Push to `main`, or open the **Actions** tab and run **Deploy to GitHub Pages** manually.
   4. The site will be live at `https://fghani27.github.io/MCS101-StructureData/`. You can also add that link to the **About** section, using the gear icon on the repo home page, so it shows at the top of the repository.
2. **Animated images in the README (what you see above).** GitHub renders animated GIFs and SVGs that use CSS animations. `assets/banner.svg` is a hand-written animated SVG, and `assets/demo.gif` is a recording of the real app.

## Project structure

```
index.html          App shell: top bar, sidebar, stage, pseudocode and log panels
css/style.css       Dark glass theme and all animations
js/core.js          Shared helpers: cancellable steps, FLIP animations, pseudocode, log, controls
js/i18n.js          English / Indonesian UI strings and the language switch (DS.t)
js/app.js           Hash router (#array, #tree, ...), speed and language controls
js/learn.js         Landing page content: explanations, real-world uses, implementations, comparison data
js/learn-id.js      Indonesian translation of the landing page content
js/overview.js      Landing page: identity card, what/why sections, search race, deep-dive tabs, comparison table, guide
js/array.js         Array visualizer
js/linkedlist.js    Linked list visualizer
js/stack.js         Stack visualizer
js/queue.js         Queue visualizer
js/tree.js          Binary search tree visualizer (SVG, tweened layout)
js/graph.js         Graph visualizer (SVG, BFS / DFS / shortest path)
js/race.js          Speed Race: two structures side by side, stopwatches, formula and real benchmark
assets/             Favicon, animated README banner and demo GIF
```
