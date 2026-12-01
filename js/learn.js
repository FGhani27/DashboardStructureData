/* Learning content shown on the overview page. */
(function () {
  DS.learn = {
    benefits: [
      { ico: '⚡', title: 'Speed', text: 'The right structure turns a million-step search into about twenty steps. Fast apps start with the right layout of data.' },
      { ico: '🗂', title: 'Organisation', text: 'Data gets a clear shape — a sequence, a hierarchy or a network — that matches the real problem you are modelling.' },
      { ico: '💾', title: 'Memory efficiency', text: 'Each structure trades memory for speed differently. Picking well avoids wasted space and expensive copying.' },
      { ico: '🧩', title: 'Reusable building blocks', text: 'Stacks, queues and graphs are solved problems. Reuse them instead of reinventing logic for every feature.' },
      { ico: '📈', title: 'Scalability', text: 'Code that works for 100 items can collapse at 10 million. Big-O thinking tells you how a structure behaves as data grows.' },
      { ico: '🎯', title: 'Interviews & algorithms', text: 'Almost every algorithm — sorting, path finding, scheduling, caching — is built on top of these structures.' },
    ],

    structures: [
      {
        id: 'array',
        title: 'Array',
        tagline: 'Fixed positions, instant lookup',
        why:
          'Arrays are the most basic and most used structure. Because every element sits next to the previous one in memory, ' +
          'the computer can jump straight to any index with one calculation. CPUs also love arrays: reading neighbours is very cache-friendly, ' +
          'so looping over an array is often the fastest thing a program can do.',
        strengths: ['O(1) access by index', 'Compact memory, great cache performance', 'Simple to sort and binary search'],
        weaknesses: ['Inserting or deleting in the middle shifts elements: O(n)', 'Fixed size (dynamic arrays resize by copying)'],
        uses: [
          ['Leaderboards & rankings', 'Scores kept sorted so rank #1 is always index 0.'],
          ['Images & matrices', 'A photo is a 2D array of pixels; spreadsheets are grids of cells.'],
          ['Lookup tables', 'Days of the week, month names, precomputed results by index.'],
          ['Buffers', 'Audio samples, network packets and file bytes are read into arrays.'],
        ],
        caseTitle: 'Real case: a game leaderboard',
        code: `class Leaderboard {
  constructor(size = 10) {
    this.size = size;
    this.scores = []; // sorted, highest first
  }

  add(player, score) {
    // binary search for the insert position: O(log n)
    let lo = 0, hi = this.scores.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.scores[mid].score >= score) lo = mid + 1;
      else hi = mid;
    }
    this.scores.splice(lo, 0, { player, score }); // shift: O(n)
    if (this.scores.length > this.size) this.scores.pop();
  }

  top(n = 3) {
    return this.scores.slice(0, n); // index access: O(1) each
  }
}

const board = new Leaderboard();
board.add('Ana', 820);
board.add('Budi', 990);
board.add('Citra', 870);
console.log(board.top()); // Budi 990, Citra 870, Ana 820`,
      },
      {
        id: 'linkedlist',
        title: 'Linked List',
        tagline: 'Cheap inserts anywhere you stand',
        why:
          'A linked list does not need one big block of memory. Each node points to the next, so adding or removing a node only ' +
          're-wires a couple of pointers — nothing has to shift. That makes linked lists ideal when items are added and removed ' +
          'constantly, and they are the foundation of stacks, queues, LRU caches and hash table buckets.',
        strengths: ['O(1) insert/delete at the head (or at a known node)', 'Grows one node at a time, no resizing', 'Easy to splice and reorder'],
        weaknesses: ['No random access: reaching item k takes k steps', 'Extra memory for every pointer, poor cache locality'],
        uses: [
          ['Music playlists', '"Next song" is literally following a next pointer.'],
          ['Browser history', 'A doubly linked list lets you go back and forward.'],
          ['Undo history & LRU caches', 'Move a node to the front in O(1) when it is used.'],
          ['Operating systems', 'Lists of free memory blocks and running processes.'],
        ],
        caseTitle: 'Real case: a music playlist',
        code: `class Song {
  constructor(title) {
    this.title = title;
    this.next = null;
  }
}

class Playlist {
  constructor() {
    this.head = null;
    this.tail = null;
  }

  add(title) { // O(1) thanks to the tail pointer
    const song = new Song(title);
    if (!this.head) this.head = this.tail = song;
    else { this.tail.next = song; this.tail = song; }
  }

  playNext(title) { // O(1): insert right after the current song (head)
    if (!this.head) return this.add(title);
    const song = new Song(title);
    song.next = this.head.next;
    this.head.next = song;
    if (this.tail === this.head) this.tail = song;
  }

  remove(title) { // O(n): walk to find it, then re-wire one pointer
    let prev = null, cur = this.head;
    while (cur && cur.title !== title) { prev = cur; cur = cur.next; }
    if (!cur) return;
    if (prev) prev.next = cur.next; else this.head = cur.next;
    if (cur === this.tail) this.tail = prev;
  }

  *[Symbol.iterator]() {
    for (let s = this.head; s; s = s.next) yield s.title;
  }
}

const p = new Playlist();
p.add('Intro'); p.add('Chorus'); p.add('Outro');
p.playNext('Bonus');
console.log([...p]); // Intro, Bonus, Chorus, Outro`,
      },
      {
        id: 'stack',
        title: 'Stack',
        tagline: 'Last in, first out',
        why:
          'A stack remembers things in reverse order, which is exactly what you need whenever you must "go back". ' +
          'Every programming language uses a call stack to remember where to return after a function finishes, ' +
          'and stacks make problems like undo, bracket matching and backtracking almost trivial.',
        strengths: ['O(1) push, pop and peek', 'Very simple — built on an array or linked list', 'Naturally reverses order'],
        weaknesses: ['Only the top is accessible', 'Searching means popping everything: O(n)'],
        uses: [
          ['Undo / redo', 'Each edit is pushed; Ctrl+Z pops the latest one.'],
          ['Function calls', 'The call stack stores return addresses and local variables.'],
          ['Syntax checking', 'Compilers and editors match ( [ { } ] ) with a stack.'],
          ['Back button & DFS', 'Backtracking through mazes, pages or graph search.'],
        ],
        caseTitle: 'Real case: undo / redo in a text editor',
        code: `class Editor {
  constructor() {
    this.text = '';
    this.undoStack = [];
    this.redoStack = [];
  }

  type(chars) {
    this.undoStack.push(this.text); // push: O(1)
    this.redoStack = [];            // new edit clears redo
    this.text += chars;
  }

  undo() {
    if (!this.undoStack.length) return;
    this.redoStack.push(this.text);
    this.text = this.undoStack.pop(); // pop: O(1)
  }

  redo() {
    if (!this.redoStack.length) return;
    this.undoStack.push(this.text);
    this.text = this.redoStack.pop();
  }
}

const doc = new Editor();
doc.type('Hello');
doc.type(' World');
doc.undo();  // "Hello"
doc.redo();  // "Hello World"
console.log(doc.text);`,
      },
      {
        id: 'queue',
        title: 'Queue',
        tagline: 'First in, first out — fair ordering',
        why:
          'A queue processes work in the order it arrived, which keeps systems fair and predictable. ' +
          'Whenever producers create work faster than consumers can handle it — print jobs, web requests, chat messages — ' +
          'a queue buffers the work safely. Queues also drive breadth-first search, which finds shortest paths.',
        strengths: ['O(1) enqueue and dequeue', 'Fair, first-come-first-served processing', 'Decouples producers from consumers'],
        weaknesses: ['Only the front is accessible', 'Naive array version makes dequeue O(n) — use a head index or ring buffer'],
        uses: [
          ['Task & job queues', 'Background jobs, emails and video encoding wait their turn.'],
          ['Printers & customer support', 'Requests are served in arrival order.'],
          ['Message brokers', 'Kafka, RabbitMQ and SQS are giant distributed queues.'],
          ['BFS & scheduling', 'Shortest paths, CPU round-robin scheduling, game turns.'],
        ],
        caseTitle: 'Real case: a customer support ticket queue',
        code: `class TicketQueue {
  constructor() {
    this.items = {};
    this.head = 0; // index of the front
    this.tail = 0; // index of the next free slot
  }

  enqueue(ticket) { // O(1)
    this.items[this.tail++] = ticket;
  }

  dequeue() { // O(1): no shifting, just move the head
    if (this.isEmpty()) return null;
    const ticket = this.items[this.head];
    delete this.items[this.head++];
    return ticket;
  }

  peek() { return this.items[this.head] ?? null; }
  isEmpty() { return this.head === this.tail; }
  get size() { return this.tail - this.head; }
}

const support = new TicketQueue();
support.enqueue({ id: 101, user: 'Dewi', issue: 'Login failed' });
support.enqueue({ id: 102, user: 'Eko', issue: 'Refund' });
console.log(support.dequeue().user); // Dewi — first come, first served
console.log(support.size);            // 1`,
      },
      {
        id: 'tree',
        title: 'Binary Search Tree',
        tagline: 'Sorted data with fast search',
        why:
          'Trees model anything hierarchical, and a binary search tree keeps data sorted while still allowing fast inserts. ' +
          'Every comparison throws away half of the remaining nodes, so finding one item among a million takes about 20 steps. ' +
          'Balanced variants (AVL, red-black, B-trees) power database indexes, file systems and ordered maps.',
        strengths: ['O(log n) search, insert and delete when balanced', 'In-order traversal returns sorted data', 'Supports range queries (all values between a and b)'],
        weaknesses: ['Becomes a slow O(n) "linked list" if inserted in sorted order without balancing', 'More complex to implement than linear structures'],
        uses: [
          ['Database indexes', 'B-trees let SQL find a row among billions quickly.'],
          ['File systems & DOM', 'Folders inside folders; HTML elements inside elements.'],
          ['Autocomplete & dictionaries', 'Ordered maps and tries suggest words as you type.'],
          ['Decision making', 'Decision trees in AI, game trees in chess engines.'],
        ],
        caseTitle: 'Real case: a phone book with sorted listing and range search',
        code: `class Contact {
  constructor(name, phone) {
    this.name = name;
    this.phone = phone;
    this.left = null;
    this.right = null;
  }
}

class PhoneBook {
  constructor() { this.root = null; }

  add(name, phone) { // O(log n) on average
    const node = new Contact(name, phone);
    if (!this.root) return (this.root = node);
    let cur = this.root;
    while (true) {
      if (name === cur.name) { cur.phone = phone; return; }
      const side = name < cur.name ? 'left' : 'right';
      if (!cur[side]) return (cur[side] = node);
      cur = cur[side];
    }
  }

  find(name) { // halve the search space every step
    let cur = this.root;
    while (cur && cur.name !== name) cur = name < cur.name ? cur.left : cur.right;
    return cur ? cur.phone : null;
  }

  between(from, to, node = this.root, out = []) { // range query
    if (!node) return out;
    if (from < node.name) this.between(from, to, node.left, out);
    if (from <= node.name && node.name <= to) out.push(node.name);
    if (node.name < to) this.between(from, to, node.right, out);
    return out;
  }
}

const book = new PhoneBook();
['Maya', 'Bayu', 'Rina', 'Andi', 'Dimas', 'Tari'].forEach((n, i) => book.add(n, '0812-' + i));
console.log(book.find('Dimas'));        // 0812-4
console.log(book.between('B', 'N'));    // Bayu, Dimas, Maya (sorted!)`,
      },
      {
        id: 'graph',
        title: 'Graph',
        tagline: 'Everything connected to everything',
        why:
          'Many real problems are about relationships, not sequences: who knows whom, which city connects to which, which task depends on which. ' +
          'Graphs capture those connections directly. With algorithms like BFS, DFS and Dijkstra they answer questions such as ' +
          '"what is the shortest route?" or "who should I suggest as a friend?".',
        strengths: ['Models any network of relationships', 'Rich algorithm toolbox: BFS, DFS, Dijkstra, topological sort', 'Adjacency list uses O(V + E) memory'],
        weaknesses: ['Algorithms are harder to reason about', 'Big graphs need careful memory and performance work'],
        uses: [
          ['Maps & navigation', 'Google Maps finds routes over a graph of roads.'],
          ['Social networks', 'Friends, followers and "people you may know".'],
          ['Recommendations', 'Users ↔ products graphs power "customers also bought".'],
          ['Dependencies', 'npm packages, build systems and course prerequisites.'],
        ],
        caseTitle: 'Real case: friend suggestions in a social network',
        code: `class SocialNetwork {
  constructor() {
    this.friends = new Map(); // adjacency list: user -> Set of friends
  }

  addUser(name) {
    if (!this.friends.has(name)) this.friends.set(name, new Set());
  }

  connect(a, b) { // undirected edge: O(1)
    this.addUser(a); this.addUser(b);
    this.friends.get(a).add(b);
    this.friends.get(b).add(a);
  }

  suggest(user) { // friends of friends, ranked by mutual friends
    const counts = new Map();
    for (const f of this.friends.get(user)) {
      for (const fof of this.friends.get(f)) {
        if (fof === user || this.friends.get(user).has(fof)) continue;
        counts.set(fof, (counts.get(fof) || 0) + 1);
      }
    }
    return [...counts].sort((x, y) => y[1] - x[1]).map(([name]) => name);
  }

  degrees(from, to) { // BFS = fewest hops between two people
    const dist = new Map([[from, 0]]);
    const queue = [from];
    while (queue.length) {
      const u = queue.shift();
      if (u === to) return dist.get(u);
      for (const v of this.friends.get(u)) {
        if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); queue.push(v); }
      }
    }
    return -1;
  }
}

const net = new SocialNetwork();
net.connect('Ani', 'Bima'); net.connect('Ani', 'Cahya');
net.connect('Bima', 'Dodi'); net.connect('Cahya', 'Dodi');
net.connect('Dodi', 'Eka');
console.log(net.suggest('Ani'));        // Dodi (2 mutual friends)
console.log(net.degrees('Ani', 'Eka')); // 3`,
      },
    ],

    /* Complexity classes drive the colour of each badge. */
    compare: {
      cols: ['Access', 'Search', 'Insert', 'Delete', 'Memory', 'Best for'],
      rows: [
        ['Array', [['by index', 'O(1)']], [['unsorted', 'O(n)'], ['sorted', 'O(log n)']],
          [['end', 'O(1)*'], ['start / middle', 'O(n)']], [['end', 'O(1)'], ['start / middle', 'O(n)']],
          'Contiguous, compact', 'Fast reads by position, iteration, sorting'],
        ['Linked List', [['k-th item', 'O(n)']], [['', 'O(n)']],
          [['head / tail', 'O(1)'], ['middle', 'O(n)']], [['head', 'O(1)'], ['by value', 'O(n)']],
          'Node + pointer each', 'Frequent inserts / removals, unknown size'],
        ['Stack', [['top', 'O(1)']], [['', 'O(n)']], [['push (top)', 'O(1)']], [['pop (top)', 'O(1)']],
          'Array or list', 'Undo, backtracking, nested structure'],
        ['Queue', [['front', 'O(1)']], [['', 'O(n)']], [['enqueue (rear)', 'O(1)']], [['dequeue (front)', 'O(1)']],
          'Array ring or list', 'Fair ordering, buffering, BFS'],
        ['Binary Search Tree', [['min / max', 'O(log n)']], [['balanced', 'O(log n)'], ['skewed', 'O(n)']],
          [['balanced', 'O(log n)']], [['balanced', 'O(log n)']],
          'Node + 2 pointers', 'Sorted data, range queries, indexes'],
        ['Graph (adj. list)', [['neighbours', 'O(deg)']], [['BFS / DFS', 'O(V + E)']],
          [['vertex / edge', 'O(1)']], [['edge', 'O(deg)'], ['vertex', 'O(V + E)']],
          'O(V + E)', 'Networks, maps, dependencies'],
      ],
    },

    guide: [
      ['I need item #k instantly', 'Array'],
      ['I add and remove items all the time', 'Linked List'],
      ['I need to undo or go back', 'Stack'],
      ['I must process things in arrival order', 'Queue'],
      ['I need data sorted and searchable', 'Binary Search Tree'],
      ['My data is about relationships', 'Graph'],
    ],
  };
})();
