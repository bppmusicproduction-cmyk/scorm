/* Isi kuis. "at" = detik video berhenti, "from" = awal bagian yang ditonton ulang. */
window.LESSON = {
  title: "Time Management: Video Interaktif",
  pass: 70,
  quiz: [
    { id: "Q1_drag_the_words", type: "drag", at: 50.3, from: 26.7,
      q: "Bantu Raka memilah tugasnya", hint: "Seret kata ke tempat yang tepat. Bisa juga klik kata, lalu klik kotaknya.",
      lines: [["Penting dan mendesak:", "kerjakan sekarang"], ["Penting, tapi tidak mendesak:", "jadwalkan"], ["Mendesak, tapi tidak penting:", "delegasikan"], ["Tidak penting dan tidak mendesak:", "kurangi atau hapus"]],
      extra: ["tunggu ditagih"],
      ok: "Dengan memilah lebih dulu, waktu Raka tidak habis untuk hal yang sekadar terlihat mendesak.",
      no: "Tanyakan dua hal pada setiap tugas: apakah penting, dan apakah mendesak?" },
    { id: "Q2_multiple_choice", type: "one", at: 78.8, from: 64.7,
      q: "Raka sedang di tengah sesi fokus 25 menit. Muncul chat yang tidak mendesak. Apa langkah terbaiknya?", hint: "Pilih satu jawaban.",
      opts: [["Menyelesaikan sesi, lalu mengecek chat saat istirahat", 1], ["Membalas cepat supaya tidak kepikiran", 0], ["Menghentikan sesi dan mengulang timer dari awal", 0], ["Membuka chat sambil tetap mengerjakan laporan", 0]],
      ok: "Jeda lima menit adalah waktu yang pas untuk mengecek pesan tanpa memutus fokus.",
      no: "Ingat, chat ini tidak mendesak. Kapan ia bisa dicek tanpa memutus fokus?" },
    { id: "Q3_multiple_answer", type: "many", at: 91.3, from: 50.9,
      q: "Kebiasaan mana saja yang membantu Raka pulang tepat waktu?", hint: "Pilih semua jawaban yang benar.",
      opts: [["Menyisakan ruang di kalender untuk hal mendadak", 1], ["Menyenyapkan notifikasi saat sesi fokus", 1], ["Menulis enam tugas terpenting sebelum pulang", 1], ["Mengecek email setiap ada pesan masuk", 0], ["Memulai hari dari tugas yang paling ringan", 0]],
      ok: "Ketiganya melindungi waktu untuk pekerjaan yang paling penting.",
      no: "Periksa lagi: mana yang melindungi waktu fokus, dan mana yang justru memutusnya?" }
  ]
};
