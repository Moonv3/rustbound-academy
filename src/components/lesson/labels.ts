import type { ActivityKind, ActivityStage } from "@/content/schema";

export const STAGE_INFO: Record<ActivityStage, { label: string; hint: string }> = {
  precheck: { label: "Pra-cek", hint: "Pemanasan tanpa XP untuk melihat titik awalmu. Salah itu wajar." },
  predict: { label: "Prediksi", hint: "Prediksi hasil kode lebih dulu, lalu jelaskan alasannya." },
  investigate: { label: "Investigasi", hint: "Selidiki perilaku kode lewat pertanyaan bertahap." },
  modify: { label: "Modifikasi", hint: "Ubah kode atau susunan yang ada sampai benar." },
  make: { label: "Bangun", hint: "Bangun solusimu sendiri dari nol." },
  guided: { label: "Latihan terbimbing", hint: "Latihan dengan langkah yang lebih terarah." },
  independent: { label: "Tantangan mandiri", hint: "Tantangan mandiri tanpa panduan langkah." },
  mastery: { label: "Mastery check", hint: "Bukti penguasaan. Wajib lulus untuk menuntaskan pelajaran." },
  review: { label: "Review", hint: "Ulangi materi yang sudah pernah dipelajari." },
};

export const KIND_LABEL: Record<ActivityKind, string> = {
  quiz: "Pilihan ganda",
  prediction: "Prediksi output",
  parsons: "Susun blok",
  "code-test": "Code lab · tes tersembunyi",
  "code-run": "Code lab · program utuh",
  explain: "Jelaskan dengan kata-katamu",
};

export const STAGE_ORDER: ActivityStage[] = [
  "precheck",
  "predict",
  "investigate",
  "modify",
  "make",
  "guided",
  "independent",
  "mastery",
  "review",
];
