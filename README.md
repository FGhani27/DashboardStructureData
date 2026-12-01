<p align="center">
  <img src="assets/banner.svg" alt="Data Structure Visualizer — animated banner" width="100%" />
</p>

# DashboardStructureData

An interactive, animated dashboard that shows **how data structures work**, step by step.
Every operation highlights the matching line of pseudocode, writes a step log, and animates the elements as they move.

**Live demo:** https://fghani27.github.io/DashboardStructureData/ (active once GitHub Pages is enabled, see below)

<p align="center">
  <img src="assets/demo.gif" alt="Demo of the visualizer: array insert and search, linked list insert, stack push/pop, queue, BST insert and in-order traversal, graph BFS" width="100%" />
</p>

## What's inside

| Type | Structure | Animated operations |
| --- | --- | --- |
| Linear | **Array** | insert at index (elements shift into the gap), remove, access by index (with memory address), linear search, bubble sort |
| Linear | **Linked List** | insert at head / tail / position, delete by value, search, with `head`, `prev` and `cur` pointers |
| Linear | **Stack (LIFO)** | push, pop, peek, overflow and underflow |
| Linear | **Queue (FIFO)** | enqueue, dequeue, front |
| Non-linear | **Binary Search Tree** | insert, search, delete (leaf, one child, two children via in-order successor), pre-order, in-order, post-order and level-order traversal |
| Non-linear | **Graph** | BFS, DFS, shortest path (unweighted), add/remove edges and nodes, drag nodes around, live adjacency list, queue/stack view |

Other features:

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
   4. The site will be live at `https://fghani27.github.io/DashboardStructureData/`. You can also add that link to the **About** section, using the gear icon on the repo home page, so it shows at the top of the repository.
2. **Animated images in the README (what you see above).** GitHub renders animated GIFs and SVGs that use CSS animations. `assets/banner.svg` is a hand-written animated SVG, and `assets/demo.gif` is a recording of the real app.

## Project structure

```
index.html          App shell: top bar, sidebar, stage, pseudocode and log panels
css/style.css       Dark glass theme and all animations
js/core.js          Shared helpers: cancellable steps, FLIP animations, pseudocode, log, controls
js/app.js           Hash router (#array, #tree, ...) and speed control
js/overview.js      Landing page with cards and the complexity cheat sheet
js/array.js         Array visualizer
js/linkedlist.js    Linked list visualizer
js/stack.js         Stack visualizer
js/queue.js         Queue visualizer
js/tree.js          Binary search tree visualizer (SVG, tweened layout)
js/graph.js         Graph visualizer (SVG, BFS / DFS / shortest path)
assets/             Favicon, animated README banner and demo GIF
```
