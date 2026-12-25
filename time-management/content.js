window.COURSE = {
  id: "time-management", no: 2, title: "Time Management", journey: "quest", mascot: "go", jicon: "performance",
  tagline: "Mengelola waktu, energi, dan fokus agar pekerjaan penting selesai — tanpa harus selalu lembur.",
  cat: "Personal Effectiveness", dur: "± 20 menit",
  hub: { t: "Misi: Senin yang Terkendali", d: "Bantu seorang supervisor menaklukkan minggu sibuknya — dari memilah prioritas sampai rencana aksi 7 hari." },
  objectives: ["Menjelaskan keterampilan inti manajemen waktu", "Memprioritaskan tugas dengan Matriks Eisenhower", "Menerapkan time blocking, Pomodoro & Ivy Lee", "Mengelola energi & fokus, bukan hanya jam"],
  units: [
    { t: "Sibuk vs Produktif", sub: "3 area & 6 keterampilan inti", icon: "bulb", m: "hello",
      intro: "Manajemen waktu = penggunaan waktu secara strategis untuk mencapai tujuan individu maupun organisasi. Seperti kata Thoreau: <i>“It is not enough to be busy… The question is: what are we busy about?”</i>",
      b: [
        { k: "cards", h: "3 Area Utama", it: [["Prioritas", "Tahu mana yang paling penting.", "target"], ["Organisasi", "Merencanakan kapan & bagaimana.", "process"], ["Eksekusi", "Menjalankan sesuai rencana.", "performance"]] },
        { k: "flip", h: "6 Keterampilan Inti", it: [["1 · Prioritas", "Tahu tugas mana yang “hulu” (harus selesai dulu) dan mana yang bisa menunggu."], ["2 · Visi & tujuan", "Prioritas hanya jalan bila tujuan jelas — jangka panjang & pendek."], ["3 · Daftar tugas", "Keluarkan dari kepala, tulis di daftar. Pikiran lebih tenang & fokus."], ["4 · Delegasi", "Jangan kerjakan sendiri yang bisa dikerjakan orang lain lebih cepat/tepat."], ["5 · Berpikir sistem", "Pahami bagaimana pekerjaan Anda terhubung dengan tim & proses lain."], ["6 · Konsentrasi", "Mampu fokus pada satu hal tanpa mudah terdistraksi."]] },
        { k: "mcq", q: "Keterampilan mana yang dimaksud: “Keluarkan dari kepala, tulis di daftar”?", o: ["Daftar tugas", "Delegasi", "Berpikir sistem", "Konsentrasi"], a: 0 }
      ] },
    { t: "Matriks Eisenhower", sub: "Penting vs mendesak", icon: "target", m: "idea",
      intro: "Penting belum tentu mendesak — dan mendesak belum tentu penting. Matriks ini dipopulerkan Stephen Covey dalam <i>The 7 Habits of Highly Effective People</i>.",
      b: [
        { k: "quad", it: [["Kerjakan Sekarang", "Q1 · Penting + Mendesak", "Krisis, komplain pelanggan, tenggat hari ini."], ["Jadwalkan", "Q2 · Penting, tidak mendesak", "Perencanaan, belajar, perbaikan proses, membangun relasi. Fokus utama orang efektif."], ["Delegasikan", "Q3 · Mendesak, tidak penting", "Sebagian rapat, interupsi, permintaan rutin."], ["Kurangi / Hapus", "Q4 · Tidak penting + tidak mendesak", "Scroll medsos, chat tak perlu, pekerjaan “sibuk” tanpa hasil."]], n: "Terlalu lama di Q1 = selalu “memadamkan api”. Sisihkan waktu untuk Q2 agar api lebih jarang muncul." },
        { k: "sort", h: "Senin pagi seorang supervisor", q: "Petakan tugas-tugas ini ke kuadran yang tepat.", b: ["Q1 Kerjakan sekarang", "Q2 Jadwalkan", "Q3 Delegasikan", "Q4 Kurangi/hapus"], it: [["Komplain pelanggan VIP harus dibalas hari ini", 0], ["Menyusun rencana training tim Q1 2027", 1], ["Rekap absensi mingguan", 2], ["Membaca semua grup chat yang tidak terkait", 3], ["Belajar fitur baru untuk perbaikan proses", 1]], fb: "Contoh tindakan: Q1 kerjakan sekarang · Q2 blok 2 jam Rabu pagi · Q3 delegasikan ke admin · Q4 mute grup." },
        { k: "cards", h: "Lepaskan yang tidak perlu", it: [["Berhenti mengejar target lama", "Yang sudah tidak relevan — “don’t throw good money after bad”.", "check"], ["Urutkan logis", "Cek dinding kokoh dulu, baru pilih warna cat.", "process"], ["Standar “cukup baik”", "Kerjakan dengan baik, bukan sempurna.", "award"]] }
      ] },
    { t: "Teknik Praktis", sub: "Time blocking · Pomodoro · Ivy Lee", icon: "practice", m: "go",
      intro: "Rencanakan di kalender, kerjakan dalam blok fokus. Tiga teknik ini bisa langsung dicoba minggu ini.",
      b: [
        { k: "tabs", h: "Pilih teknik", it: [
          ["Time Blocking", "<p>Jadwalkan <b>tugas</b>, bukan hanya rapat. Contoh:</p><ul><li>08.00 Cek email & chat (30 mnt)</li><li>08.30 FOKUS: Laporan bulanan (Q2)</li><li>10.15 Rapat tim</li><li>11.00 FOKUS: Analisis data</li><li>13.00 Tindak lanjut & koordinasi</li><li>15.00 Buffer hal mendadak</li><li>16.30 Ivy Lee: tulis 6 prioritas besok</li></ul><p class='small muted'>Pecah tugas dalam blok 15–30 menit; blok di kalender juga memberi tahu rekan kapan Anda sedang fokus.</p>"],
          ["Pomodoro", "<p><b>Fokus 25 menit → istirahat 5 menit → ulangi 4× → istirahat panjang.</b></p><p>Varian: blok 50 menit. Karena hanya “meminta” diri fokus sebentar, lebih mudah mulai.</p>"],
          ["Ivy Lee", "<ol><li>Akhir hari: tulis 6 tugas terpenting untuk besok</li><li>Urutkan berdasarkan tingkat kepentingan</li><li>Kerjakan berurutan mulai nomor 1, jangan pindah sebelum selesai</li><li>Yang belum selesai masuk daftar hari berikutnya</li></ol>"]] },
        { k: "order", q: "Susun langkah metode Ivy Lee.", it: ["Akhir hari: tulis 6 tugas terpenting untuk besok", "Urutkan berdasarkan tingkat kepentingan", "Kerjakan berurutan mulai dari nomor 1", "Pindahkan yang belum selesai ke daftar hari berikutnya"] },
        { k: "mcq", q: "Siklus Pomodoro standar adalah…", o: ["Fokus 25 menit, istirahat 5 menit, ulangi 4×, lalu istirahat panjang", "Fokus 90 menit tanpa jeda", "Fokus 10 menit, istirahat 10 menit", "Kerjakan 6 tugas sekaligus"], a: 0 }
      ] },
    { t: "Energi & Fokus", sub: "Alat M365 & pencuri waktu", icon: "spark", m: "strong",
      intro: "Manajemen waktu juga soal energi. Kenali jam terbaik Anda dan singkirkan pencuri waktu.",
      b: [
        { k: "cards", it: [["Kenali jam terbaik", "Jam paling segar untuk pekerjaan berpikir berat; balas email & rapat di jam lain.", "bulb"], ["Lingkungan fokus", "Notifikasi HP senyap, tutup tab yang tidak perlu, status “Focusing” di Teams.", "target"], ["Istirahat cerdas", "Jeda singkat tiap ±30 menit atau setelah satu tugas — jalan sebentar, bukan scroll video.", "spark"], ["Sisi manusia", "Jadwalkan juga olahraga, makan & waktu keluarga. Tanpa itu, risiko burnout naik.", "team"]] },
        { k: "sort", h: "Pakai alat yang sudah ada", q: "Cocokkan kebutuhan dengan alat Microsoft 365-nya.", b: ["Outlook Calendar", "Microsoft To Do", "Planner", "Teams"], it: [["Time blocking", 0], ["Daftar harian / Ivy Lee (My Day)", 1], ["Tugas tim", 2], ["Status fokus (Do not disturb)", 3]] },
        { k: "dd", h: "Pencuri waktu & penangkalnya", yl: "Lakukan", xl: "Hindari", y: ["Rapat dengan agenda & durasi jelas", "Satukan waktu cek email (2–3× sehari)", "Selesaikan tugas 2 menit langsung", "Katakan “tidak” atau “nanti” dengan sopan"], x: ["Multitasking terus-menerus", "Membuka chat setiap ada notifikasi", "Menunda tugas besar tanpa dipecah", "Mengejar sempurna untuk setiap tugas"] }
      ] },
    { t: "Untuk Leader & Rencana 7 Hari", sub: "Kelola waktu tim", icon: "growth", m: "great", win: "Rencana 7 hari Anda siap dijalankan!",
      intro: "Leader mengelola waktu tim, bukan hanya waktunya sendiri.",
      b: [
        { k: "steps", h: "Untuk para leader", it: [["Komunikasikan tujuan & prioritas", "Dengan jelas agar tim tidak menebak."], ["Delegasikan sesuai kekuatan", "Cocokkan tugas dengan kekuatan anggota tim."], ["Lindungi blok fokus tim", "Kenali jam produktif tim."], ["Hormati jam istirahat", "Hindari pesan kerja di luar jam kerja — gunakan send later."], ["Buat prosedur", "Untuk masalah berulang agar waktu tidak terbuang."]] },
        { k: "check", h: "Rencana Aksi 7 Hari", it: ["Hari 1: catat semua tugas, petakan ke Matriks Eisenhower", "Hari 2: blok 2 sesi fokus di kalender", "Hari 3: coba 4 putaran Pomodoro", "Hari 4: matikan notifikasi saat blok fokus", "Hari 5: tulis 6 prioritas besok (Ivy Lee)", "Hari 6–7: refleksi — apa yang berhasil, apa yang diubah"] },
        { k: "key", q: "Bukan soal sibuk, tapi sibuk untuk apa.", s: "Prioritaskan · jadwalkan · fokus · istirahat. “Until we can manage time, we can manage nothing else.” — Peter Drucker", m: "great" }
      ] }
  ],
  quiz: [
    { q: "Perencanaan, belajar, dan perbaikan proses termasuk kuadran…", o: ["Q2 — Penting, tidak mendesak (Jadwalkan)", "Q1 — Kerjakan sekarang", "Q3 — Delegasikan", "Q4 — Hapus"], a: 0 },
    { q: "Apa risiko terlalu lama berada di Q1?", o: ["Selalu “memadamkan api” dan api makin sering muncul", "Terlalu banyak waktu luang", "Tim jadi terlalu mandiri", "Tidak ada risiko"], a: 0 },
    { q: "Rekap absensi mingguan yang mendesak tapi bisa dikerjakan admin sebaiknya…", o: ["Didelegasikan", "Dikerjakan sendiri sekarang", "Dihapus", "Ditunda tanpa batas"], a: 0 },
    { q: "Inti metode Ivy Lee adalah…", o: ["Menulis 6 tugas terpenting untuk besok dan mengerjakannya berurutan", "Bekerja 25 menit lalu istirahat 5 menit", "Mengerjakan tugas termudah dulu", "Menjadwalkan semua rapat di pagi hari"], a: 0 },
    { q: "Alat M365 yang paling cocok untuk time blocking adalah…", o: ["Outlook Calendar", "Forms", "OneNote", "SharePoint"], a: 0 },
    { q: "Manakah kebiasaan yang termasuk “pencuri waktu”?", o: ["Membuka chat setiap ada notifikasi", "Menyelesaikan tugas 2 menit langsung", "Rapat dengan agenda jelas", "Menyatukan waktu cek email"], a: 0 }
  ],
  closing: "Mulai besok pagi: blok satu sesi fokus untuk pekerjaan Q2 Anda.",
  source: "Sumber: Management Consulted — Time Management: How to Keep Employees Productive (2024) · Disusun ulang untuk keperluan pembelajaran. Contoh supervisor, jadwal, pemetaan ke M365, dan rencana 7 hari adalah tambahan penyusun."
};
