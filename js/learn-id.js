/* Indonesian translation of the landing page content in learn.js. Code samples are shared. */
(function () {
  DS.learnI18n = DS.learnI18n || {};
  DS.learnI18n.id = {
    benefits: [
      { title: 'Kecepatan', text: 'Struktur yang tepat mengubah pencarian sejuta langkah menjadi sekitar dua puluh langkah. Aplikasi yang cepat dimulai dari susunan data yang tepat.' },
      { title: 'Keteraturan', text: 'Data mendapat bentuk yang jelas — urutan, hierarki, atau jaringan — yang sesuai dengan masalah nyata yang sedang dimodelkan.' },
      { title: 'Efisiensi memori', text: 'Setiap struktur menukar memori dengan kecepatan secara berbeda. Pilihan yang tepat menghindari ruang terbuang dan penyalinan yang mahal.' },
      { title: 'Komponen yang bisa dipakai ulang', text: 'Stack, queue, dan graf adalah solusi yang sudah teruji. Pakai ulang, jangan menulis ulang logika untuk setiap fitur.' },
      { title: 'Skalabilitas', text: 'Kode yang lancar untuk 100 data bisa ambruk di 10 juta data. Analisis Big-O menunjukkan perilaku struktur saat data bertambah.' },
      { title: 'Wawancara & algoritma', text: 'Hampir semua algoritma — pengurutan, pencarian jalur, penjadwalan, caching — dibangun di atas struktur-struktur ini.' },
    ],

    structures: {
      array: {
        tagline: 'Posisi tetap, akses instan',
        why:
          'Array adalah struktur paling dasar dan paling sering dipakai. Karena setiap elemen berada tepat di sebelah elemen sebelumnya di memori, ' +
          'komputer bisa langsung melompat ke indeks mana pun dengan satu perhitungan. CPU juga sangat menyukai array: membaca elemen yang bersebelahan ' +
          'sangat ramah cache, sehingga perulangan di atas array sering menjadi operasi tercepat dalam sebuah program.',
        strengths: ['Akses berdasarkan indeks O(1)', 'Memori ringkas, performa cache sangat baik', 'Mudah diurutkan dan dicari dengan binary search'],
        weaknesses: ['Sisip atau hapus di tengah menggeser elemen: O(n)', 'Ukuran tetap (array dinamis membesar dengan cara menyalin)'],
        uses: [
          ['Leaderboard & peringkat', 'Skor disimpan terurut sehingga peringkat #1 selalu di indeks 0.'],
          ['Gambar & matriks', 'Foto adalah array 2D berisi piksel; spreadsheet adalah grid sel.'],
          ['Tabel lookup', 'Nama hari, nama bulan, atau hasil yang dihitung sebelumnya berdasarkan indeks.'],
          ['Buffer', 'Sampel audio, paket jaringan, dan byte file dibaca ke dalam array.'],
        ],
        caseTitle: 'Kasus nyata: leaderboard game',
      },
      linkedlist: {
        tagline: 'Sisip murah di posisi mana pun',
        why:
          'Linked list tidak membutuhkan satu blok memori besar. Setiap node menunjuk ke node berikutnya, sehingga menambah atau menghapus node ' +
          'hanya mengubah beberapa pointer — tidak ada yang perlu digeser. Karena itu linked list cocok untuk data yang sering ditambah dan dihapus, ' +
          'dan menjadi dasar dari stack, queue, LRU cache, dan bucket pada hash table.',
        strengths: ['Sisip/hapus di head (atau di node yang sudah diketahui) O(1)', 'Tumbuh satu node demi satu node, tanpa resize', 'Mudah disambung dan diatur ulang'],
        weaknesses: ['Tidak ada akses acak: mencapai elemen ke-k butuh k langkah', 'Butuh memori tambahan untuk setiap pointer, lokalitas cache buruk'],
        uses: [
          ['Playlist musik', '"Lagu berikutnya" secara harfiah adalah mengikuti pointer next.'],
          ['Riwayat browser', 'Doubly linked list memungkinkan tombol kembali dan maju.'],
          ['Riwayat undo & LRU cache', 'Pindahkan node ke depan dalam O(1) saat dipakai.'],
          ['Sistem operasi', 'Daftar blok memori kosong dan proses yang sedang berjalan.'],
        ],
        caseTitle: 'Kasus nyata: playlist musik',
      },
      stack: {
        tagline: 'Terakhir masuk, pertama keluar',
        why:
          'Stack mengingat sesuatu dalam urutan terbalik, persis yang dibutuhkan setiap kali kita harus "kembali". ' +
          'Setiap bahasa pemrograman memakai call stack untuk mengingat ke mana harus kembali setelah sebuah fungsi selesai, ' +
          'dan stack membuat masalah seperti undo, pencocokan kurung, dan backtracking menjadi sangat mudah.',
        strengths: ['Push, pop, dan peek O(1)', 'Sangat sederhana — dibangun di atas array atau linked list', 'Secara alami membalik urutan'],
        weaknesses: ['Hanya bagian atas yang bisa diakses', 'Mencari berarti mem-pop semuanya: O(n)'],
        uses: [
          ['Undo / redo', 'Setiap perubahan di-push; Ctrl+Z mem-pop perubahan terakhir.'],
          ['Pemanggilan fungsi', 'Call stack menyimpan alamat kembali dan variabel lokal.'],
          ['Pengecekan sintaks', 'Compiler dan editor mencocokkan ( [ { } ] ) dengan stack.'],
          ['Tombol kembali & DFS', 'Backtracking di labirin, halaman, atau pencarian graf.'],
        ],
        caseTitle: 'Kasus nyata: undo / redo di editor teks',
      },
      queue: {
        tagline: 'Pertama masuk, pertama keluar — adil',
        why:
          'Queue memproses pekerjaan sesuai urutan kedatangan, sehingga sistem tetap adil dan dapat diprediksi. ' +
          'Setiap kali produsen membuat pekerjaan lebih cepat daripada yang bisa ditangani konsumen — antrean cetak, request web, pesan chat — ' +
          'queue menampung pekerjaan itu dengan aman. Queue juga menjadi dasar breadth-first search untuk mencari jalur terpendek.',
        strengths: ['Enqueue dan dequeue O(1)', 'Pemrosesan adil, siapa cepat dia dapat', 'Memisahkan produsen dari konsumen'],
        weaknesses: ['Hanya bagian depan yang bisa diakses', 'Versi array sederhana membuat dequeue O(n) — pakai indeks head atau ring buffer'],
        uses: [
          ['Antrean tugas & job', 'Job latar belakang, email, dan encoding video menunggu giliran.'],
          ['Printer & layanan pelanggan', 'Permintaan dilayani sesuai urutan kedatangan.'],
          ['Message broker', 'Kafka, RabbitMQ, dan SQS adalah queue raksasa yang terdistribusi.'],
          ['BFS & penjadwalan', 'Jalur terpendek, penjadwalan CPU round-robin, giliran dalam game.'],
        ],
        caseTitle: 'Kasus nyata: antrean tiket layanan pelanggan',
      },
      tree: {
        title: 'Pohon Pencarian Biner (BST)',
        tagline: 'Data terurut dengan pencarian cepat',
        why:
          'Tree memodelkan apa pun yang berhierarki, dan binary search tree menjaga data tetap terurut sambil tetap bisa disisipi dengan cepat. ' +
          'Setiap perbandingan membuang separuh node yang tersisa, sehingga mencari satu data di antara sejuta hanya butuh sekitar 20 langkah. ' +
          'Varian yang seimbang (AVL, red-black, B-tree) menjadi dasar indeks database, sistem file, dan ordered map.',
        strengths: ['Cari, sisip, dan hapus O(log n) jika seimbang', 'Traversal in-order menghasilkan data terurut', 'Mendukung query rentang (semua nilai antara a dan b)'],
        weaknesses: ['Menjadi "linked list" O(n) yang lambat jika disisipi data terurut tanpa penyeimbangan', 'Lebih rumit diimplementasikan dibanding struktur linear'],
        uses: [
          ['Indeks database', 'B-tree memungkinkan SQL menemukan satu baris di antara miliaran dengan cepat.'],
          ['Sistem file & DOM', 'Folder di dalam folder; elemen HTML di dalam elemen.'],
          ['Autocomplete & kamus', 'Ordered map dan trie menyarankan kata saat kamu mengetik.'],
          ['Pengambilan keputusan', 'Decision tree di AI, game tree di mesin catur.'],
        ],
        caseTitle: 'Kasus nyata: buku telepon dengan daftar terurut dan pencarian rentang',
      },
      graph: {
        title: 'Graf',
        tagline: 'Semua terhubung dengan semua',
        why:
          'Banyak masalah nyata adalah tentang hubungan, bukan urutan: siapa kenal siapa, kota mana terhubung ke kota mana, tugas mana bergantung pada tugas mana. ' +
          'Graf merepresentasikan hubungan itu secara langsung. Dengan algoritma seperti BFS, DFS, dan Dijkstra, graf menjawab pertanyaan seperti ' +
          '"rute mana yang terpendek?" atau "siapa yang sebaiknya disarankan sebagai teman?".',
        strengths: ['Memodelkan jaringan hubungan apa pun', 'Banyak algoritma siap pakai: BFS, DFS, Dijkstra, topological sort', 'Adjacency list memakai memori O(V + E)'],
        weaknesses: ['Algoritmanya lebih sulit dipahami', 'Graf besar butuh perhatian khusus pada memori dan performa'],
        uses: [
          ['Peta & navigasi', 'Google Maps mencari rute di atas graf jalan raya.'],
          ['Jejaring sosial', 'Teman, pengikut, dan "orang yang mungkin kamu kenal".'],
          ['Rekomendasi', 'Graf pengguna ↔ produk menghasilkan "pembeli lain juga membeli".'],
          ['Dependensi', 'Paket npm, sistem build, dan prasyarat mata kuliah.'],
        ],
        caseTitle: 'Kasus nyata: saran teman di jejaring sosial',
      },
    },

    compare: [
      ['Array', [['berdasarkan indeks', 'O(1)']], [['tak terurut', 'O(n)'], ['terurut', 'O(log n)']],
        [['di akhir', 'O(1)*'], ['di awal / tengah', 'O(n)']], [['di akhir', 'O(1)'], ['di awal / tengah', 'O(n)']],
        'Bersebelahan, ringkas', 'Baca cepat berdasarkan posisi, iterasi, pengurutan'],
      ['Linked List', [['elemen ke-k', 'O(n)']], [['', 'O(n)']],
        [['head / tail', 'O(1)'], ['tengah', 'O(n)']], [['head', 'O(1)'], ['berdasarkan nilai', 'O(n)']],
        'Node + pointer per elemen', 'Sering sisip / hapus, ukuran tidak diketahui'],
      ['Stack', [['atas (top)', 'O(1)']], [['', 'O(n)']], [['push (atas)', 'O(1)']], [['pop (atas)', 'O(1)']],
        'Array atau list', 'Undo, backtracking, struktur bersarang'],
      ['Queue', [['depan', 'O(1)']], [['', 'O(n)']], [['enqueue (belakang)', 'O(1)']], [['dequeue (depan)', 'O(1)']],
        'Ring array atau list', 'Urutan adil, buffering, BFS'],
      ['Pohon Pencarian Biner', [['min / maks', 'O(log n)']], [['seimbang', 'O(log n)'], ['miring', 'O(n)']],
        [['seimbang', 'O(log n)']], [['seimbang', 'O(log n)']],
        'Node + 2 pointer', 'Data terurut, query rentang, indeks'],
      ['Graf (adj. list)', [['tetangga', 'O(deg)']], [['BFS / DFS', 'O(V + E)']],
        [['simpul / edge', 'O(1)']], [['edge', 'O(deg)'], ['simpul', 'O(V + E)']],
        'O(V + E)', 'Jaringan, peta, dependensi'],
    ],

    guide: [
      ['Saya butuh elemen ke-k secara instan', 'array'],
      ['Saya sering menambah dan menghapus data', 'linkedlist'],
      ['Saya perlu fitur undo atau kembali', 'stack'],
      ['Saya harus memproses sesuai urutan kedatangan', 'queue'],
      ['Saya butuh data terurut yang mudah dicari', 'tree'],
      ['Data saya berupa hubungan antar entitas', 'graph'],
    ],
  };
})();
