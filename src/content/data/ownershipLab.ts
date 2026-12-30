export type LabTokenState = "owner" | "moved" | "borrowed" | "borrowed-mut" | "copy" | "invalid";

export type LabToken = {
  name: string;
  role: string;
  state: LabTokenState;
};

export type LabStep = {
  code: string;
  verdict: "ok" | "error";
  note: string;
  error?: string;
  tokens: LabToken[];
  heap: string[];
};

export type LabScenario = {
  id: string;
  title: string;
  intro: string;
  steps: LabStep[];
  takeaway: string;
};

export const OWNERSHIP_LAB: LabScenario[] = [
  {
    id: "move",
    title: "Move · Buku Mantra berpindah",
    intro: "Ikuti perjalanan sebuah String ketika kepemilikannya dipindahkan. Tekan 'Langkah berikutnya' untuk menjalankan kode baris demi baris.",
    steps: [
      {
        code: 'let s1 = String::from("akademi");',
        verdict: "ok",
        note: "String dibuat. s1 adalah pemilik teks 'akademi' yang tersimpan di heap.",
        tokens: [{ name: "s1", role: 'String "akademi"', state: "owner" }],
        heap: ['"akademi" (milik s1)'],
      },
      {
        code: "let s2 = s1;",
        verdict: "ok",
        note: "Kepemilikan dipindahkan (move). Sekarang s2 pemiliknya; s1 tidak lagi valid, walaupun teksnya tetap satu di heap.",
        tokens: [
          { name: "s1", role: "tidak valid (sudah dipindah)", state: "moved" },
          { name: "s2", role: 'String "akademi"', state: "owner" },
        ],
        heap: ['"akademi" (milik s2)'],
      },
      {
        code: 'println!("{}", s2);',
        verdict: "ok",
        note: "s2 adalah pemilik sah, jadi boleh dipakai. Program mencetak: akademi.",
        tokens: [
          { name: "s1", role: "tidak valid (sudah dipindah)", state: "moved" },
          { name: "s2", role: 'String "akademi"', state: "owner" },
        ],
        heap: ['"akademi" (milik s2)'],
      },
      {
        code: 'println!("{}", s1);',
        verdict: "error",
        error: "error[E0382]: borrow of moved value: `s1`",
        note: "Compiler menolak. s1 sudah tidak memiliki nilai; memakainya berarti mengakses nilai yang sudah dipindahkan.",
        tokens: [
          { name: "s1", role: "tidak valid (sudah dipindah)", state: "moved" },
          { name: "s2", role: 'String "akademi"', state: "owner" },
        ],
        heap: ['"akademi" (milik s2)'],
      },
    ],
    takeaway: "Move memindahkan kepemilikan tanpa menyalin data. Setelah move, hanya pemilik baru yang sah.",
  },
  {
    id: "clone",
    title: "Clone · Segel Kembar",
    intro: "Bagaimana jika kedua nama benar-benar harus memiliki data sendiri? Clone membuat salinan baru secara eksplisit.",
    steps: [
      {
        code: 'let s1 = String::from("akademi");',
        verdict: "ok",
        note: "s1 memiliki satu buffer teks di heap.",
        tokens: [{ name: "s1", role: 'String "akademi"', state: "owner" }],
        heap: ['"akademi" (milik s1)'],
      },
      {
        code: "let s2 = s1.clone();",
        verdict: "ok",
        note: "clone() membuat buffer baru dan menyalin isinya. Sekarang ada dua pemilik atas dua data yang berbeda.",
        tokens: [
          { name: "s1", role: 'String "akademi"', state: "owner" },
          { name: "s2", role: 'String "akademi" (salinan)', state: "owner" },
        ],
        heap: ['"akademi" (milik s1)', '"akademi" (milik s2)'],
      },
      {
        code: 'println!("{} {}", s1, s2);',
        verdict: "ok",
        note: "Keduanya valid dan mencetak: akademi akademi. Ingat: clone menyalin data dan bisa berbiaya.",
        tokens: [
          { name: "s1", role: 'String "akademi"', state: "owner" },
          { name: "s2", role: 'String "akademi" (salinan)', state: "owner" },
        ],
        heap: ['"akademi" (milik s1)', '"akademi" (milik s2)'],
      },
    ],
    takeaway: "Clone membuat salinan independen. Gunakan hanya jika dua salinan benar-benar dibutuhkan.",
  },
  {
    id: "copy",
    title: "Copy · Batu permata kecil",
    intro: "Tipe sederhana seperti i32 disalin otomatis. Tidak ada move dan tidak perlu clone.",
    steps: [
      {
        code: "let x = 5;",
        verdict: "ok",
        note: "x menyimpan nilai 5 bertipe i32.",
        tokens: [{ name: "x", role: "i32 = 5", state: "copy" }],
        heap: [],
      },
      {
        code: "let y = x;",
        verdict: "ok",
        note: "Karena i32 adalah Copy, nilai 5 disalin ke y. x tetap valid.",
        tokens: [
          { name: "x", role: "i32 = 5", state: "copy" },
          { name: "y", role: "i32 = 5", state: "copy" },
        ],
        heap: [],
      },
      {
        code: 'println!("{} {}", x, y);',
        verdict: "ok",
        note: "Keduanya valid dan mencetak: 5 5.",
        tokens: [
          { name: "x", role: "i32 = 5", state: "copy" },
          { name: "y", role: "i32 = 5", state: "copy" },
        ],
        heap: [],
      },
    ],
    takeaway: "Tipe Copy (i32, bool, char, f64, tuple Copy) disalin otomatis; pemilik lama tetap valid.",
  },
  {
    id: "borrow",
    title: "Borrow · Banyak pembaca",
    intro: "Referensi immutable meminjam data tanpa mengambil kepemilikan. Banyak pembaca boleh datang bersamaan.",
    steps: [
      {
        code: 'let nama = String::from("Kael");',
        verdict: "ok",
        note: "nama adalah pemilik data.",
        tokens: [{ name: "nama", role: 'String "Kael"', state: "owner" }],
        heap: ['"Kael" (milik nama)'],
      },
      {
        code: "let r1 = &nama;",
        verdict: "ok",
        note: "r1 meminjam nama secara immutable. Pemilik tetap nama.",
        tokens: [
          { name: "nama", role: 'String "Kael"', state: "owner" },
          { name: "r1", role: "&String → nama", state: "borrowed" },
        ],
        heap: ['"Kael" (milik nama)'],
      },
      {
        code: "let r2 = &nama;",
        verdict: "ok",
        note: "Pembaca kedua boleh: banyak referensi immutable ke nilai yang sama diperbolehkan.",
        tokens: [
          { name: "nama", role: 'String "Kael"', state: "owner" },
          { name: "r1", role: "&String → nama", state: "borrowed" },
          { name: "r2", role: "&String → nama", state: "borrowed" },
        ],
        heap: ['"Kael" (milik nama)'],
      },
      {
        code: 'println!("{} {}", r1, r2);',
        verdict: "ok",
        note: "Keduanya membaca data yang sama dan mencetak: Kael Kael.",
        tokens: [
          { name: "nama", role: 'String "Kael"', state: "owner" },
          { name: "r1", role: "&String → nama", state: "borrowed" },
          { name: "r2", role: "&String → nama", state: "borrowed" },
        ],
        heap: ['"Kael" (milik nama)'],
      },
    ],
    takeaway: "Referensi immutable (&T) tidak mengambil kepemilikan; banyak pembaca boleh aktif bersamaan.",
  },
  {
    id: "conflict",
    title: "Konflik · Penulis dan pembaca",
    intro: "Satu mutable borrow bersifat eksklusif. Lihat apa yang terjadi saat pembaca masih aktif.",
    steps: [
      {
        code: 'let mut nama = String::from("Kael");',
        verdict: "ok",
        note: "nama mutable agar bisa dipinjam secara mutable.",
        tokens: [{ name: "nama", role: 'String "Kael" (mut)', state: "owner" }],
        heap: ['"Kael" (milik nama)'],
      },
      {
        code: "let r1 = &nama;",
        verdict: "ok",
        note: "r1 meminjam secara immutable.",
        tokens: [
          { name: "nama", role: 'String "Kael" (mut)', state: "owner" },
          { name: "r1", role: "&String → nama", state: "borrowed" },
        ],
        heap: ['"Kael" (milik nama)'],
      },
      {
        code: "let r2 = &mut nama;",
        verdict: "error",
        error: "error[E0502]: cannot borrow `nama` as mutable because it is also borrowed as immutable",
        note: "Ditolak compiler. r1 masih akan dipakai nanti, jadi pinjaman immutable-nya masih aktif saat r2 mencoba meminjam secara mutable.",
        tokens: [
          { name: "nama", role: 'String "Kael" (mut)', state: "owner" },
          { name: "r1", role: "&String → nama (masih aktif)", state: "borrowed" },
          { name: "r2", role: "&mut String (ditolak)", state: "invalid" },
        ],
        heap: ['"Kael" (milik nama)'],
      },
    ],
    takeaway: "Aturan: banyak &T, ATAU satu &mut T, tidak keduanya saat aktif. Selesaikan pembaca dulu, baru pinjam mutable.",
  },
];
