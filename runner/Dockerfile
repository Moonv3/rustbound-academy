# Runner Rust terisolasi untuk The Rustbound Academy.
#
# Build:
#   docker build -t rustbound-runner:1.101.0 -f runner/Dockerfile runner
#
# Lalu jalankan aplikasi dengan:
#   RUNNER_BACKEND=docker
#
# Catatan:
# - Pin versi toolchain sesuai blueprint (1.101.0). Jika tag image belum tersedia
#   di registry Anda, ganti ARG RUST_VERSION ke versi yang tersedia atau cermin internal.
# - Image ini tidak berisi kode pengguna. Kode hanya di-mount sementara oleh aplikasi
#   ke /work lalu dihapus setelah setiap pemeriksaan.

ARG RUST_VERSION=1.101.0
FROM rust:${RUST_VERSION}-slim-bookworm

# Jalankan sebagai pengguna tanpa hak istimewa.
RUN useradd --create-home --uid 10001 --shell /usr/sbin/nologin sandbox

ENV HOME=/home/sandbox \
    CARGO_HOME=/home/sandbox/.cargo \
    RUSTUP_HOME=/usr/local/rustup

USER sandbox
WORKDIR /work

# Aplikasi selalu menjalankan image dengan perintah eksplisit (rustc / berkas biner),
# sehingga CMD hanya berfungsi sebagai penjaga bila image dijalankan manual.
CMD ["rustc", "--version"]
