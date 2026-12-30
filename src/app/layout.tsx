import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Rustbound Academy — Chronicles of the Borrow Checker",
    template: "%s · Rustbound Academy",
  },
  description:
    "Akademi Rust berbahasa Indonesia untuk pemula total: belajar lewat cerita bergaya manhwa, menulis kode Rust sungguhan, dan membuktikan penguasaan lewat tes serta refleksi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>
        <a href="#main" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
