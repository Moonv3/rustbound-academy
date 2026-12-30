import { moduleSchema, type ModuleInfo } from "../schema";

export type { ModuleInfo };

const rawModules: ModuleInfo[] = [
  {
    id: "M0",
    order: 0,
    stage: "I",
    stageName: "Awakening",
    arc: "The World Behind the Screen",
    title: "Welcome to the Digital World",
    tagline: "Sebelum menulis kode, pahami dulu mesin yang menjalankannya.",
    summary:
      "Membangun model mental komputer dan kosakata dasar: hardware, software, operating system, file, folder, path, proses, terminal, hingga pipeline source code → compiler → executable → program berjalan.",
    workloadHours: "4–6 jam",
    icon: "machine",
  },
  {
    id: "M1",
    order: 1,
    stage: "I",
    stageName: "Awakening",
    arc: "The First Thought",
    title: "The Logic Awakening",
    tagline: "Memecah masalah sebelum memilih sintaks.",
    summary:
      "Input–process–output, dekomposisi, sequence, selection, repetition, pseudocode, trace table, dan test case normal, boundary, serta invalid.",
    workloadHours: "6–8 jam",
    icon: "path",
  },
  {
    id: "M2",
    order: 2,
    stage: "I",
    stageName: "Awakening",
    arc: "The First Spell",
    title: "First Contact with Rust",
    tagline: "Toolchain yang bisa diulang dan pengalaman compile pertama.",
    summary:
      "Peran rustup, rustc, dan Cargo; membuat proyek; mengenali Cargo.toml, src/main.rs, Cargo.lock; menjalankan cargo check, build, run; serta menulis program Rust pertama.",
    workloadHours: "5–7 jam",
    icon: "terminal",
  },
  {
    id: "M3",
    order: 3,
    stage: "I",
    stageName: "Awakening",
    arc: "The Elements of Data",
    title: "The Language of Values",
    tagline: "Binding, tipe, ekspresi, dan operator.",
    summary:
      "let, let mut, const, shadowing; integer, float, bool, char; tuple dan array; type inference dan annotation; operator aritmetika, perbandingan, logika; expression vs statement.",
    workloadHours: "8–10 jam",
    icon: "scroll",
  },
  {
    id: "M4",
    order: 4,
    stage: "I",
    stageName: "Awakening",
    arc: "Paths and Spellcraft",
    title: "The Art of Decisions and Functions",
    tagline: "Mengubah algoritma menjadi fungsi yang bisa dipanggil dan diuji.",
    summary:
      "if/else dan match sederhana, loop, while, for, break, continue; fungsi, parameter, return type; scope dan block expression; mini-project kalkulator dan tebak angka.",
    workloadHours: "10–12 jam",
    icon: "spark",
  },
  {
    id: "M5",
    order: 5,
    stage: "II",
    stageName: "Laws of Rust",
    arc: "The Borrower's Oath",
    title: "The Sacred Law of Ownership",
    tagline: "Satu nilai, satu pemilik — dan aturan pinjam yang dijaga compiler.",
    summary:
      "Owner, scope, drop, move, Copy, Clone; immutable dan mutable reference; aturan aliasing; slice &str dan &[T]; dangling reference. Inti identitas Rust.",
    workloadHours: "12–16 jam",
    icon: "guardian",
  },
  {
    id: "M6",
    order: 6,
    stage: "II",
    stageName: "Laws of Rust",
    arc: "The Shape of Existence",
    title: "The Architecture of Data",
    tagline: "Memodelkan benda dan state program secara eksplisit.",
    summary:
      "Struct, impl, methods, associated functions; enum dengan payload; match exhaustive, if let, let else; domain modeling untuk status, role, event, dan result.",
    workloadHours: "8–10 jam",
    icon: "architect",
  },
  {
    id: "M7",
    order: 7,
    stage: "II",
    stageName: "Laws of Rust",
    arc: "The Infinite Inventory",
    title: "The Treasury of Collections",
    tagline: "Mengelola banyak data dan string dengan ownership yang tepat.",
    summary:
      "Vec<T>, String vs &str, UTF-8, HashMap<K, V>, entry API, iterasi by reference/mut/owned, dan memilih struktur data sesuai kebutuhan.",
    workloadHours: "8–10 jam",
    icon: "treasury",
  },
  {
    id: "M8",
    order: 8,
    stage: "II",
    stageName: "Laws of Rust",
    arc: "The Error Guardian",
    title: "The Art of Resilience",
    tagline: "Membuat kegagalan eksplisit dan menghindari panic yang tidak perlu.",
    summary:
      "Panic vs recoverable error; Option, Result, match, if let, map/ok_or; operator ?; parse dan validasi input; custom error enum sebagai pengenalan.",
    workloadHours: "8–10 jam",
    icon: "lighthouse",
  },
  {
    id: "M9",
    order: 9,
    stage: "III",
    stageName: "Architect",
    arc: "Organizing the Realm",
    title: "The Kingdom of Modules and Crates",
    tagline: "Kode yang bisa dipakai ulang, ditemukan, dan dipelihara.",
    summary:
      "Package, crate, module; mod, pub, use, privacy; file-based modules; dependency dan Cargo.lock; menilai crate; dokumentasi rustdoc.",
    workloadHours: "8–10 jam",
    icon: "map",
  },
  {
    id: "M10",
    order: 10,
    stage: "III",
    stageName: "Architect",
    arc: "Universal Spellcraft",
    title: "The Power of Abstraction",
    tagline: "Generalisasi tanpa tenggelam dalam type system.",
    summary:
      "Generics pada function, struct, enum; trait sebagai kontrak; trait bounds dan impl Trait; static vs dynamic dispatch; lifetime elision dan annotation sederhana.",
    workloadHours: "8–12 jam",
    icon: "spark",
  },
  {
    id: "M11",
    order: 11,
    stage: "III",
    stageName: "Architect",
    arc: "Transforming the Data Stream",
    title: "The Flow of Functional Magic",
    tagline: "Closures dan iterator untuk mengolah data secara idiomatik.",
    summary:
      "Closure dan capture; Fn, FnMut, FnOnce; iter, iter_mut, into_iter; map, filter, enumerate, find, any, fold, collect; memilih loop atau iterator.",
    workloadHours: "6–8 jam",
    icon: "storm",
  },
  {
    id: "M12",
    order: 12,
    stage: "III",
    stageName: "Architect",
    arc: "The Guardian's Standard",
    title: "The Discipline of Engineering",
    tagline: "Menguji, membaca diagnostics, dan merawat kode.",
    summary:
      "Debugging loop; diagnostics Rust; unit, integration, dan doc test; cargo test, fmt, clippy; Git dasar; code review dan refactoring.",
    workloadHours: "10–12 jam",
    icon: "scroll",
  },
  {
    id: "M13",
    order: 13,
    stage: "IV",
    stageName: "Expedition",
    arc: "The Guild Expedition",
    title: "Build a Real CLI Application",
    tagline: "Menggabungkan semua konsep menjadi aplikasi nyata.",
    summary:
      "Argumen command line, stdin/stdout/stderr, std::fs, pemisahan domain–logic–interface–storage, validasi, error boundary, test, README, dan capstone CLI persisten.",
    workloadHours: "16–24 jam",
    icon: "expedition",
    badge: "Independent Builder",
  },
  {
    id: "M14",
    order: 14,
    stage: "ADV",
    stageName: "Beyond the Academy",
    arc: "The Parallel Realm",
    title: "Shared Memory and Concurrency",
    tagline: "Pengayaan: smart pointers dan concurrency setelah ownership solid.",
    summary:
      "Box, Rc, Arc; Cell/RefCell, Mutex; thread, join handle, move closure; mpsc channel; Send dan Sync; dasar deadlock. Bukan prasyarat kelulusan inti.",
    workloadHours: "8–12 jam",
    icon: "storm",
  },
  {
    id: "M15",
    order: 15,
    stage: "ADV",
    stageName: "Beyond the Academy",
    arc: "The Realm of Futures",
    title: "The Async Frontier",
    tagline: "Pengayaan: async Rust dengan prasyarat yang jelas.",
    summary:
      "I/O-bound vs CPU-bound; concurrency, parallelism, asynchronous scheduling; Future, async fn, await; executor/runtime; timeout dan cancellation. Bukan prasyarat kelulusan inti.",
    workloadHours: "8–12 jam",
    icon: "portal",
  },
];

export const MODULES: ModuleInfo[] = rawModules.map((m) => moduleSchema.parse(m));
export const MODULE_BY_ID: Record<string, ModuleInfo> = Object.fromEntries(MODULES.map((m) => [m.id, m]));

export const STAGE_META: Record<ModuleInfo["stage"], { name: string; arc: string; description: string }> = {
  I: {
    name: "Stage I · Awakening",
    arc: "The World Behind the Screen",
    description: "Fondasi digital, cara berpikir komputasional, dan dasar bahasa Rust.",
  },
  II: {
    name: "Stage II · Laws of Rust",
    arc: "The Borrower's Oath",
    description: "Hukum kepemilikan, pemodelan data, koleksi, dan kegagalan.",
  },
  III: {
    name: "Stage III · Architect",
    arc: "The Guild Architect",
    description: "Struktur proyek, abstraksi, iterator, dan disiplin rekayasa.",
  },
  IV: {
    name: "Stage IV · Expedition",
    arc: "The Guild Expedition",
    description: "Membangun aplikasi CLI nyata yang persisten dan teruji.",
  },
  ADV: {
    name: "Advanced Extension · Beyond the Academy",
    arc: "Beyond the Academy",
    description: "Pengayaan setelah fondasi kuat. Tidak menghambat kelulusan inti.",
  },
};
