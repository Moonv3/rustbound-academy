import { lessonSchema, type Lesson } from "../../schema";

export const m14Lessons: Lesson[] = [
  lessonSchema.parse({
    schemaVersion: "1.0",
    contentId: "m14-smart-pointer-concurrency",
    moduleId: "M14",
    version: 1,
    order: 1,
    title: "Alam Paralel: Smart Pointer dan Concurrency",
    subtitle: "Pengayaan: Box, Rc, Arc, RefCell, Mutex, thread, mpsc channel, Send/Sync, dan risiko deadlock",
    estimatedMinutes: 65,
    objectives: [
      { id: "m14.smart-pointer", text: "Menjelaskan Box, Rc, dan Arc beserta use case masing-masing." },
      { id: "m14.interior", text: "Membedakan Cell/RefCell dan Mutex pada level konseptual." },
      { id: "m14.thread-channel", text: "Membuat thread sederhana dan mengirim data melalui mpsc channel." },
      { id: "m14.send-sync", text: "Menjelaskan Send dan Sync secara intuitif serta mengidentifikasi risiko deadlock dan data race." },
    ],
    prerequisites: ["m11.closure", "m8.result", "m13.architecture"],
    story: {
      arcTitle: "The Parallel Realm",
      panels: [
        {
          id: "m14-p1",
          title: "Gerbang Banyak Lorong",
          visual: "storm",
          caption:
            "Di balik pintu khusus, Kael menemukan ruang dengan banyak lorong identik. Pekerja-pekerja kecil berdatangan, masing-masing membawa baki. Mereka tidak boleh menaruh baki di lorong yang sama tanpa penjaga, dan tidak boleh saling menunggu selamanya.",
          alt: "Ilustrasi ruang bawah tanah bercahaya dengan banyak lorong sejajar dan pekerja kecil membawa kotak.",
          dialogue: [
            {
              speaker: "Penjaga Lorong",
              text: "Thread adalah lorong kerja. Arc adalah kunci salinan yang boleh dipegang banyak pekerja; Mutex adalah penjaga loker tempat satu orang mengubah isi dalam satu waktu.",
              side: "left",
            },
            {
              speaker: "Kael",
              text: "Kalau dua pekerja saling menunggu kunci yang dipegang satu sama lain?",
              side: "right",
            },
            {
              speaker: "Penjaga Lorong",
              text: "Itulah deadlock. Mutex menjaga data, tetapi ia tidak merancang urutan kerjamu.",
              side: "left",
            },
          ],
        },
        {
          id: "m14-p2",
          title: "Pipa Pesan",
          visual: "architect",
          caption:
            "Di tengah ruangan, pipa-pipa tembaga menyalurkan kotak pesan dari banyak pengirim ke satu penerima. Pengirim boleh mengirim bersamaan; penerima mengambil satu per satu. Saat semua pengirim menutup pipa, aliran berhenti dengan rapi.",
          alt: "Ilustrasi pipa tembaga bercahaya mengalirkan kotak pesan ke sebuah wadah di tengah ruangan.",
          dialogue: [
            {
              speaker: "Penjaga Lorong",
              text: "mpsc berarti banyak pengirim, satu penerima. Mengirim pesan memindahkan kepemilikan data ke penerima — tidak ada data yang dipakai bersama secara diam-diam.",
              side: "left",
            },
          ],
        },
      ],
    },
    concept: {
      sections: [
        {
          heading: "Box<T>: satu pemilik di heap",
          paragraphs: [
            "Box<T> menyimpan nilai T di heap dan menyisakan pointer kecil berukuran tetap di stack. Box tetap memiliki nilai di dalamnya dengan aturan ownership yang sama seperti nilai biasa: saat Box di-drop, nilai di heap ikut di-drop. Kegunaan utamanya adalah ketika ukuran tipe tidak diketahui saat kompilasi, terutama tipe rekursif seperti daftar atau pohon: enum Pohon yang punya varian berisi Pohon lain akan ditolak compiler tanpa indirection karena ukurannya menjadi tak hingga, tetapi Box<Pohon> memiliki ukuran pointer yang tetap.",
            "Box juga berguna untuk tipe besar yang sering dipindahkan (memindahkan pointer lebih murah daripada menyalin seluruh data), dan untuk menyimpan trait object seperti Box<dyn Trait> yang sudah dikenal di M10. Box tidak menambah kepemilikan bersama: tetap hanya satu pemilik.",
          ],
          code: {
            language: "rust",
            source: `#[derive(Debug)]
enum Pohon {
    Daun(i32),
    Cabang(Box<Pohon>, Box<Pohon>),
}

fn jumlah(pohon: &Pohon) -> i32 {
    match pohon {
        Pohon::Daun(n) => *n,
        Pohon::Cabang(kiri, kanan) => jumlah(kiri) + jumlah(kanan),
    }
}

fn main() {
    let pohon = Pohon::Cabang(
        Box::new(Pohon::Cabang(
            Box::new(Pohon::Daun(1)),
            Box::new(Pohon::Daun(2)),
        )),
        Box::new(Pohon::Daun(3)),
    );
    println!("{:?}", pohon);
    println!("jumlah: {}", jumlah(&pohon)); // jumlah: 6

    let besar = Box::new([0u8; 1024]);
    println!("ukuran pohon di stack: {} byte", std::mem::size_of::<Pohon>());
    println!("panjang data di heap: {}", besar.len());
}`,
            caption: "Tanpa Box, Pohon akan berukuran tak hingga; dengan Box, ukurannya tetap sebesar pointer.",
          },
        },
        {
          heading: "Rc<T> dan Arc<T>: banyak pemilik",
          paragraphs: [
            "Kadang satu nilai perlu dipakai di beberapa tempat tanpa menyalin data besarnya, misalnya beberapa struktur yang berbagi daftar konfigurasi yang sama. Rc<T> (reference counted) menyimpan hitungan berapa banyak pemilik. Rc::clone(&nilai) menambah hitungan tanpa menyalin T; saat pemilik terakhir di-drop, nilai di dalamnya dibersihkan. Rc hanya untuk single-thread dan memberi akses immutable: kamu tidak bisa mengubah isi T lewat Rc tanpa interior mutability.",
            "Arc<T> (atomic reference counted) adalah versi thread-safe dari Rc untuk kepemilikan bersama antar-thread. Perbedaannya, penghitung Arc memakai operasi atomik sehingga aman diperbarui dari beberapa thread. Keduanya tidak memberi mutasi biasa: untuk mengubah data bersama, pasangkan Arc dengan Mutex (atau tipe sinkronisasi lain), dan Rc dengan RefCell.",
          ],
          code: {
            language: "rust",
            source: `use std::rc::Rc;

#[derive(Debug)]
struct Peta {
    nama: String,
}

fn main() {
    let peta = Rc::new(Peta { nama: String::from("Lembah Kabut") });

    // Rc::clone menambah pemilik; data Peta tidak disalin.
    let untuk_kael = Rc::clone(&peta);
    let untuk_lyra = Rc::clone(&peta);
    println!("pemilik: {}", Rc::strong_count(&peta)); // 3

    println!("{}", untuk_kael.nama);
    println!("{:?}", untuk_lyra);

    drop(untuk_kael);
    println!("setelah satu drop: {}", Rc::strong_count(&peta)); // 2
    println!("apakah satu-satunya? {}", Rc::ptr_eq(&peta, &untuk_lyra)); // true
}`,
            caption: "Rc::clone hanya menambah hitungan pemilik; data di dalamnya dipakai bersama secara immutable.",
          },
        },
        {
          heading: "Interior mutability: Cell, RefCell, dan Mutex",
          paragraphs: [
            "Aturan borrow Rust diperiksa saat kompilasi, dan itu menyulitkan pola tertentu seperti graf dengan tautan balik, observer, atau state yang diubah lewat referensi bersama. Interior mutability memindahkan pemeriksaan aturan pinjam ke waktu lain. Cell<T> (untuk tipe Copy sederhana) memungkinkan mengganti nilai lewat &self dengan get/set. RefCell<T> memeriksa aturan borrow saat program berjalan: borrow() memberi Ref yang hanya baca dan borrow_mut() memberi RefMut yang bisa mengubah; bila kamu melanggar aturan (dua borrow_mut bersamaan atau borrow_mut saat borrow masih aktif), program panic. Karena itu RefCell tidak menghapus aturan pinjam — ia hanya memindahkan pengecekannya ke runtime.",
            "Untuk data yang dibagi antar-thread, alat yang sesuai adalah Mutex<T>. Mutex mengunci data: lock() mengembalikan Result<MutexGuard<T>, ...> yang harus di-unwrap/ditangani; selama guard hidup, thread lain yang memanggil lock() menunggu. Saat guard di-drop (keluar scope), kunci dilepas. Jika thread panic saat memegang guard, Mutex menjadi 'poisoned' sehingga lock() mengembalikan Err — tanda bahwa data mungkin setengah berubah. Cell dan RefCell bukan untuk berbagi antar-thread; Mutex melindungi akses bersamaan."
          ],
          code: {
            language: "rust",
            source: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    // RefCell: aturan borrow diperiksa saat runtime.
    let catatan = Rc::new(RefCell::new(Vec::new()));
    let salinan = Rc::clone(&catatan);

    salinan.borrow_mut().push(String::from("halo"));
    catatan.borrow_mut().push(String::from("dunia"));

    println!("{:?}", catatan.borrow()); // ["halo", "dunia"]

    // Dua borrow_mut yang hidup bersamaan akan panic saat runtime:
    // let a = catatan.borrow_mut();
    // let b = catatan.borrow_mut(); // panic: already borrowed
    // println!("{:?}", b);
}`,
            caption: "Rc<RefCell<T>> memungkinkan mutasi data yang dimiliki bersama dalam satu thread.",
          },
          callout: {
            tone: "warning",
            title: "RefCell memindahkan risiko ke runtime",
            body: "Borrow checker compile-time mencegah konflik pinjam sebelum program berjalan. RefCell melewati pemeriksaan itu dan menggantinya dengan panic bila aturan dilanggar, jadi gunakan hanya bila pola memang membutuhkannya dan uji jalur-jalurnya.",
          },
        },
        {
          heading: "Thread, join handle, dan mpsc channel",
          paragraphs: [
            "std::thread::spawn mengambil closure dan menjalankannya di thread baru. Closure biasanya memakai move agar variabel yang dipakai benar-benar dipindahkan ke thread itu. spawn mengembalikan JoinHandle<T>; method join() menunggu thread selesai dan mengembalikan Result<T, Box<dyn Any + Send>> — Err bila thread panic. Tanpa join (atau mekanisme tunggu lain), main bisa selesai dan program berhenti sebelum thread menyelesaikan pekerjaannya.",
            "Untuk berbagi data antar-thread, Rust menganjurkan message passing lewat std::sync::mpsc::channel(). channel() mengembalikan (tx, rx): pengirim (Sender) dan penerima (Receiver). Sender bisa di-clone untuk banyak produsen; Receiver hanya satu. tx.send(nilai) memindahkan kepemilikan nilai ke channel dan mengembalikan Result (Err bila penerima sudah di-drop). rx.recv() memblokir sampai ada pesan atau semua pengirim di-drop, lalu mengembalikan Err. Iterasi for pesan in rx berlanjut sampai semua Sender di-drop, jadi ingat drop(tx) asli di main setelah clone ke worker. Urutan pesan dari beberapa worker tidak dijamin."
          ],
          code: {
            language: "rust",
            source: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for id in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            let hasil = id * id;
            tx.send(format!("worker {}: {}", id, hasil)).unwrap();
        });
    }
    // Drop pengirim asli di main, jika tidak rx tidak akan pernah selesai.
    drop(tx);

    let mut pesan: Vec<String> = rx.iter().collect();
    pesan.sort(); // urutan antar-worker tidak dijamin; urutkan hanya untuk tampilan
    for p in pesan {
        println!("{}", p);
    }

    // Contoh join handle:
    let handle = thread::spawn(|| 21 * 2);
    let nilai = handle.join().expect("thread panic");
    println!("nilai dari thread: {}", nilai); // 42
}`,
            caption: "Tiga worker mengirim hasil lewat channel; drop(tx) menandai tidak ada pengirim lagi.",
          },
        },
        {
          heading: "Arc<Mutex<T>>, Send, Sync, dan deadlock",
          paragraphs: [
            "Untuk state bersama yang bisa diubah banyak thread, gunakan Arc<Mutex<T>>. Arc menyediakan pemilik bersama; Mutex memastikan hanya satu thread yang mengubah T pada satu waktu. Pola umum: buat Arc::new(Mutex::new(nilai)), clone Arc untuk tiap thread, di dalam thread panggil lock().unwrap() dan pakai guard-nya; pastikan guard di-drop secepat mungkin setelah selesai mengubah data. Jangan menahan guard saat melakukan operasi lambat atau saat mencoba mengunci Mutex lain bila thread lain bisa melakukannya dalam urutan sebaliknya — itu resep deadlock.",
            "Send dan Sync adalah auto trait penanda. Tipe yang Send boleh dipindahkan kepemilikannya ke thread lain; tipe yang Sync boleh dipakai bersama lewat referensi &T dari beberapa thread (setara dengan &T: Send). Tipe yang aman dibagi harus Sync. Rc dan RefCell bukan Sync (Rc juga bukan Send) karena penghitung/pinjaman mereka tidak aman dipakai bersamaan. Arc<T> Send+Sync bila T Send+Sync; Mutex<T> Sync bila T Send. Data race tidak mungkin terjadi di kode Rust yang lolos compiler tanpa unsafe, tetapi deadlock, starvation, dan bug logika konkurensi tetap mungkin. Deadlock terjadi saat sekumpulan thread saling menunggu sumber daya yang dipegang thread lain, misalnya dua thread mengunci A lalu B sementara dua lainnya mengunci B lalu A. Pencegahannya: tetapkan urutan penguncian global, hindari memegang dua lock sekaligus bila bisa, dan gunakan channel sebagai alternatif kepemilikan.",
          ],
          code: {
            language: "rust",
            source: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let penghitung = Arc::new(Mutex::new(0u32));

    let mut handles = Vec::new();
    for _ in 0..4 {
        let salinan = Arc::clone(&penghitung);
        handles.push(thread::spawn(move || {
            for _ in 0..1_000 {
                // Guard hanya hidup selama blok ini.
                let mut nilai = salinan.lock().unwrap();
                *nilai += 1;
            }
        }));
    }

    for handle in handles {
        handle.join().unwrap();
    }

    let akhir = penghitung.lock().unwrap();
    println!("total: {}", *akhir); // total: 4000
}`,
            caption: "Arc memungkinkan kepemilikan bersama; Mutex memastikan hanya satu thread mengubah nilai pada satu waktu.",
          },
          callout: {
            tone: "note",
            title: "Concurrency bukan parallelism, dan Arc bukan obat mujarab",
            body: "Concurrency adalah mengurus banyak tugas sekaligus; parallelism adalah benar-benar menjalankannya bersamaan di banyak inti. Arc<Mutex<T>> tidak membuat logika otomatis benar: ia hanya membuat akses data aman dari data race. Deadlock dan urutan operasi tetap tanggung jawab perancang.",
          },
        },
      ],
      glossary: [
        { term: "Box<T>", definition: "Smart pointer yang menyimpan nilai T di heap dengan satu pemilik." },
        { term: "Tipe rekursif", definition: "Tipe yang definisinya merujuk dirinya sendiri, membutuhkan indirection seperti Box agar ukurannya diketahui." },
        { term: "Rc<T>", definition: "Reference-counted pointer untuk banyak pemilik dalam satu thread; hanya memberi akses immutable." },
        { term: "Arc<T>", definition: "Reference-counted pointer dengan penghitung atomik untuk berbagi kepemilikan antar-thread." },
        { term: "Rc::clone / Arc::clone", definition: "Menambah hitungan pemilik tanpa menyalin data di dalamnya." },
        { term: "Interior mutability", definition: "Pola mengubah data lewat referensi bersama dengan memindahkan pemeriksaan aturan pinjam ke runtime atau sinkronisasi." },
        { term: "Cell<T>", definition: "Wadah interior mutability untuk nilai Copy: get dan set lewat &self." },
        { term: "RefCell<T>", definition: "Wadah interior mutability yang memeriksa aturan borrow saat runtime dan panic bila dilanggar." },
        { term: "Mutex<T>", definition: "Kunci saling eksklusif yang melindungi data agar hanya satu thread dapat mengaksesnya pada satu waktu." },
        { term: "MutexGuard", definition: "Guard dari lock(); memberi akses ke data dan melepas kunci saat di-drop." },
        { term: "Thread", definition: "Jalur eksekusi terpisah yang dibuat dengan std::thread::spawn." },
        { term: "JoinHandle", definition: "Pegangan thread yang method join()-nya menunggu thread selesai dan mengembalikan hasilnya." },
        { term: "mpsc channel", definition: "Saluran multi-producer single-consumer untuk mengirim nilai dari pengirim ke penerima." },
        { term: "Send", definition: "Auto trait penanda bahwa kepemilikan nilai boleh dipindahkan ke thread lain." },
        { term: "Sync", definition: "Auto trait penanda bahwa referensi &T boleh dibagikan ke beberapa thread." },
        { term: "Data race", definition: "Dua akses bersamaan ke data yang sama dengan setidaknya satu penulisan tanpa sinkronisasi." },
        { term: "Deadlock", definition: "Kondisi saat thread saling menunggu sumber daya yang dipegang satu sama lain sehingga tidak ada yang berjalan." },
      ],
    },
    workedExample: {
      title: "Memecah pekerjaan ke beberapa worker",
      problem:
        "Kael perlu menghitung jumlah kuadrat dari angka 1 sampai 8. Ia membandingkan versi berurutan dengan versi yang membagi data ke empat worker thread, mengirim subtotal lewat channel, lalu versi yang mengakumulasi total ke Arc<Mutex<u32>>.",
      steps: [
        {
          subgoal: "Hitung baseline berurutan",
          explanation:
            "Versi berurutan menjadi pembanding yang benar: 1 + 4 + 9 + 16 + 25 + 36 + 49 + 64 = 204. Versi paralel nanti harus menghasilkan angka yang sama.",
          code: `fn kerja(n: u32) -> u32 {
    n * n
}

fn main() {
    let data: Vec<u32> = (1..=8).collect();
    let total_berurutan: u32 = data.iter().map(|n| kerja(*n)).sum();
    println!("berurutan: {}", total_berurutan); // berurutan: 204
}`,
        },
        {
          subgoal: "Bagi data ke worker dan kumpulkan lewat channel",
          explanation:
            "data.chunks(2) memecah data menjadi potongan dua elemen. Setiap potongan disalin menjadi Vec milik worker dan dikirim bersama salinan Sender. drop(tx) menutup pengirim asli sehingga rx.iter() berhenti setelah keempat worker selesai. Total adalah jumlah semua subtotal — hasilnya harus 204.",
          code: `use std::sync::mpsc;
use std::thread;

fn kerja(n: u32) -> u32 {
    n * n
}

fn main() {
    let data: Vec<u32> = (1..=8).collect();
    let (tx, rx) = mpsc::channel();

    for potongan in data.chunks(2) {
        let bagian = potongan.to_vec();
        let tx = tx.clone();
        thread::spawn(move || {
            let subtotal: u32 = bagian.iter().map(|n| kerja(*n)).sum();
            tx.send(subtotal).unwrap();
        });
    }
    drop(tx);

    let total_paralel: u32 = rx.iter().sum();
    println!("paralel: {}", total_paralel); // paralel: 204
}`,
        },
        {
          subgoal: "Versi Arc<Mutex<u32>> dengan join",
          explanation:
            "Di sini worker tidak mengirim pesan; mereka menambahkan subtotal ke satu penghitung bersama yang dilindungi Mutex. Kunci hanya dipegang selama penambahan. join menunggu semua worker selesai sebelum total dicetak.",
          code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let data: Vec<u32> = (1..=8).collect();
    let total = Arc::new(Mutex::new(0u32));
    let mut handles = Vec::new();

    for potongan in data.chunks(2) {
        let bagian = potongan.to_vec();
        let total = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            let subtotal: u32 = bagian.iter().map(|n| n * n).sum();
            let mut angka = total.lock().unwrap();
            *angka += subtotal;
        }));
    }

    for handle in handles {
        handle.join().unwrap();
    }

    let akhir = total.lock().unwrap();
    println!("total: {}", *akhir); // total: 204
}`,
        },
      ],
      pitfall: {
        title: "Menahan dua lock atau mengunci ulang lock yang sama",
        explanation:
          "Mutex tidak reentrant: memanggil lock() lagi pada Mutex yang sama saat guard masih hidup di thread yang sama akan menunggu selamanya. Dua thread yang masing-masing memegang lock A lalu meminta B, sementara yang lain memegang B lalu meminta A, juga deadlock. Tetapkan urutan penguncian yang konsisten, lepas guard sebelum mengambil lock lain bila memungkinkan, atau kirim data lewat channel alih-alih berbagi state.",
      },
    },
    activities: [
      {
        id: "m14-pre-1",
        kind: "quiz",
        stage: "precheck",
        title: "Tebakan awal: kapan Box diperlukan?",
        prompt: "Kapan Box<T> paling tepat digunakan?",
        xp: 0,
        options: [
          "Saat nilai perlu disimpan di heap dengan satu pemilik, misalnya untuk tipe rekursif yang ukurannya tidak bisa ditentukan saat kompilasi",
          "Saat banyak thread perlu mengubah data yang sama",
          "Saat beberapa bagian program perlu memiliki data yang sama tanpa menyalinnya",
          "Saat kita ingin mematikan pemeriksaan tipe",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Box memberi indirection berukuran tetap dan tetap mengikuti aturan satu pemilik.",
          "Untuk banyak thread yang mengubah data bersama, gunakan Arc<Mutex<T>> atau channel.",
          "Kepemilikan bersama adalah tugas Rc (satu thread) atau Arc (antar-thread).",
          "Box tidak mematikan pemeriksaan tipe; ia hanya menempatkan nilai di heap.",
        ],
        explanation:
          "Box<T> menyimpan nilai di heap dengan satu pemilik. Kegunaan klasiknya adalah tipe rekursif seperti enum pohon, di mana tanpa Box ukurannya menjadi tak hingga.",
      },
      {
        id: "m14-predict-1",
        kind: "prediction",
        stage: "predict",
        title: "Predict: hitungan pemilik Rc",
        prompt: "Apa keluaran program ini?",
        xp: 10,
        language: "rust",
        code: `use std::rc::Rc;

fn main() {
    let peta = Rc::new(String::from("peta"));
    let a = Rc::clone(&peta);
    let b = Rc::clone(&a);
    println!("{}", Rc::strong_count(&peta));
    drop(a);
    println!("{}", Rc::strong_count(&peta));
    println!("{}", b);
}`,
        requireReason: true,
        options: [
          "3 lalu 2 lalu peta",
          "1 lalu 1 lalu peta",
          "3 lalu 1 lalu peta",
          "Gagal compile karena Rc::clone(&a) tidak boleh dipanggil dari salinan",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. peta, a, dan b adalah tiga pemilik (3); drop(a) menyisakan peta dan b (2); b menunjuk String yang sama sehingga mencetak peta.",
          "Rc::clone menambah pemilik baru, bukan menyalin nilai menjadi pemilik terpisah.",
          "drop(a) hanya mengurangi satu pemilik; peta dan b masih ada sehingga hitungannya 2.",
          "Rc::clone(&a) sah dan justru menambah hitungan; semua salinan menunjuk alokasi yang sama.",
        ],
        explanation:
          "Rc::clone menambah hitungan pemilik tanpa menyalin data. Awalnya ada tiga pemilik (peta, a, b); drop(a) menyisakan dua. b masih bisa membaca data yang sama.",
      },
      {
        id: "m14-investigate-1",
        kind: "quiz",
        stage: "investigate",
        title: "Mengapa Rc tidak bisa dikirim ke thread lain?",
        prompt:
          "Compiler menolak kode yang mencoba mengirim Rc<String> ke thread lain dengan pesan bahwa Rc<String> tidak mengimplementasikan Send. Apa alasan konseptualnya?",
        xp: 12,
        options: [
          "Penghitung pemilik pada Rc diperbarui tanpa sinkronisasi atomik, sehingga dua thread yang meng-clone atau men-drop Rc bersamaan bisa merusak hitungan; untuk antar-thread gunakan Arc",
          "String di dalam Rc tidak boleh dibaca dari thread lain",
          "Rust melarang semua tipe yang dialokasikan di heap dikirim ke thread",
          "Rc sengaja dikunci agar hanya main yang boleh membuatnya",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Penghitung Rc non-atomik; Arc memakai penghitung atomik agar aman diperbarui dari beberapa thread.",
          "Masalahnya bukan String-nya (String sendiri Send), melainkan penghitung Rc yang tidak aman untuk akses bersamaan.",
          "Banyak tipe heap seperti Box dan String aman dikirim ke thread.",
          "Tidak ada aturan khusus main; Send/Sync adalah penanda keamanan thread berdasarkan implementasi internal tipe.",
        ],
        explanation:
          "Rc memperbarui hitungan referensi dengan operasi biasa (non-atomik). Jika dua thread melakukan clone/drop bersamaan, hitungan bisa salah dan memicu use-after-free atau kebocoran. Arc memakai atomik sehingga aman dikirim antar-thread.",
      },
      {
        id: "m14-guided-1",
        kind: "code-test",
        stage: "guided",
        title: "Code lab: jumlah kuadrat paralel dengan channel",
        prompt:
          "Lengkapi fungsi jumlah_paralel(data: &[u32]) -> u32 yang membagi data ke beberapa worker thread (misalnya potongan berukuran 2), masing-masing worker menghitung jumlah kuadrat potongannya, mengirim subtotal melalui mpsc channel, lalu fungsi mengembalikan jumlah semua subtotal. Slice kosong harus mengembalikan 0 tanpa panic. Perhatikan drop pengirim asli agar rx.iter() berhenti.",
        xp: 15,
        starterCode: `use std::sync::mpsc;
use std::thread;

fn jumlah_paralel(data: &[u32]) -> u32 {
    // TODO: untuk tiap potongan data (chunks(2)), spawn worker yang mengirim
    // jumlah kuadrat potongan ke channel; drop tx asli; jumlahkan rx.
    let _ = mpsc::channel::<u32>();
    0
}`,
        publicExamples: [
          "jumlah_paralel(&[]) == 0",
          "jumlah_paralel(&[1, 2, 3, 4]) == 30",
          "jumlah_paralel(&(1..=8).collect::<Vec<_>>()) == 204",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(jumlah_paralel(&[]), 0);
}

#[test]
fn case_2() {
    assert_eq!(jumlah_paralel(&[5]), 25);
    assert_eq!(jumlah_paralel(&[1, 2]), 5);
}

#[test]
fn case_3() {
    assert_eq!(jumlah_paralel(&[1, 2, 3, 4]), 30);
    assert_eq!(jumlah_paralel(&[3, 0, 4]), 25);
}

#[test]
fn case_4() {
    let data: Vec<u32> = (1..=8).collect();
    assert_eq!(jumlah_paralel(&data), 204);
}

#[test]
fn case_5() {
    let data: Vec<u32> = (1..=10).collect();
    assert_eq!(jumlah_paralel(&data), 385);
}`,
        hints: [
          "Jika data kosong, langsung return 0 sebelum membuat channel.",
          "Buat (tx, rx) = mpsc::channel(); lalu untuk potongan in data.chunks(2): salin potongan.to_vec(), clone tx, dan thread::spawn(move || { let subtotal: u32 = bagian.iter().map(|n| n * n).sum(); tx.send(subtotal).unwrap(); }).",
          "Setelah loop, panggil drop(tx) agar rx.iter() berhenti saat semua worker selesai, lalu kembalikan rx.iter().sum().",
        ],
        workedSolution: `use std::sync::mpsc;
use std::thread;

fn jumlah_paralel(data: &[u32]) -> u32 {
    if data.is_empty() {
        return 0;
    }
    let (tx, rx) = mpsc::channel();
    for potongan in data.chunks(2) {
        let bagian = potongan.to_vec();
        let tx = tx.clone();
        thread::spawn(move || {
            let subtotal: u32 = bagian.iter().map(|n| n * n).sum();
            let _ = tx.send(subtotal);
        });
    }
    drop(tx);
    rx.iter().sum()
}`,
      },
      {
        id: "m14-guided-2",
        kind: "quiz",
        stage: "guided",
        title: "Mengapa drop(tx) diperlukan?",
        prompt:
          "Di main, kamu membuat (tx, rx), lalu meng-clone tx untuk setiap worker dan memindahkan clone itu ke thread. Setelah loop spawn, kamu ingin memakai for pesan in rx. Apa yang terjadi jika baris drop(tx) tidak ditulis?",
        xp: 12,
        options: [
          "Loop for pesan in rx tidak pernah selesai karena pengirim asli tx masih hidup di main, sehingga rx tidak pernah menerima sinyal bahwa semua pengirim sudah ditutup",
          "Program gagal compile karena tx tidak boleh hidup setelah clone",
          "Pesan dari worker hilang semua",
          "rx akan panic saat menerima pesan pertama",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Iterasi rx berakhir hanya setelah semua Sender di-drop; tx asli yang masih hidup membuat rx menunggu selamanya.",
          "Kode tetap bisa dikompilasi; masalahnya terjadi saat runtime (loop menggantung).",
          "Pesan tetap masuk ke antrean, tetapi loop tidak berhenti setelah semua worker selesai.",
          "rx tidak panic; ia memblokir menunggu pesan atau penutupan semua pengirim.",
        ],
        explanation:
          "Channel menganggap pengiriman selesai ketika semua Sender di-drop. Karena tx asli tetap hidup di main, rx.recv() terus menunggu. drop(tx) setelah spawn menutup pengirim asli sehingga loop berhenti dengan benar setelah worker selesai.",
      },
      {
        id: "m14-independent-1",
        kind: "code-test",
        stage: "independent",
        title: "Tantangan mandiri: menggandakan data dengan thread",
        prompt:
          "Lengkapi fungsi gandakan_paralel(data: &[u32]) -> Vec<u32> yang mengembalikan Vec berisi setiap elemen data dikali 2 dengan urutan yang sama seperti input. Fungsi harus memakai beberapa thread (misalnya satu thread per elemen) dan menggabungkan hasilnya dengan join. Slice kosong menghasilkan Vec kosong. Jangan mengubah signature.",
        xp: 30,
        starterCode: `use std::thread;

fn gandakan_paralel(data: &[u32]) -> Vec<u32> {
    // TODO: spawn thread untuk tiap elemen, kumpulkan JoinHandle, lalu join sesuai urutan
    data.to_vec()
}`,
        publicExamples: [
          "gandakan_paralel(&[]) == Vec::<u32>::new()",
          "gandakan_paralel(&[1, 2, 3]) == vec![2, 4, 6]",
          "gandakan_paralel(&[10]) == vec![20]",
        ],
        hiddenTests: `#[test]
fn case_1() {
    assert_eq!(gandakan_paralel(&[]), Vec::<u32>::new());
}

#[test]
fn case_2() {
    assert_eq!(gandakan_paralel(&[10]), vec![20]);
    assert_eq!(gandakan_paralel(&[0]), vec![0]);
}

#[test]
fn case_3() {
    assert_eq!(gandakan_paralel(&[1, 2, 3]), vec![2, 4, 6]);
}

#[test]
fn case_4() {
    assert_eq!(gandakan_paralel(&[5, 1, 4, 2, 3]), vec![10, 2, 8, 4, 6]);
}

#[test]
fn case_5() {
    let data: Vec<u32> = (1..=9).collect();
    assert_eq!(gandakan_paralel(&data), vec![2, 4, 6, 8, 10, 12, 14, 16, 18]);
}`,
        hints: [
          "data.iter().map(|&n| thread::spawn(move || n * 2)).collect::<Vec<_>>() membuat satu handle per elemen.",
          "Karena join dipanggil sesuai urutan handle dalam Vec, urutan hasil tetap sama dengan input.",
          "Handles.into_iter().map(|h| h.join().unwrap()).collect() menghasilkan Vec<u32>.",
        ],
        workedSolution: `use std::thread;

fn gandakan_paralel(data: &[u32]) -> Vec<u32> {
    let handles: Vec<_> = data
        .iter()
        .map(|&n| thread::spawn(move || n * 2))
        .collect();

    handles
        .into_iter()
        .map(|handle| handle.join().unwrap())
        .collect()
}`,
      },
      {
        id: "m14-make-1",
        kind: "explain",
        stage: "make",
        title: "Jelaskan: Rc<RefCell<T>> vs Arc<Mutex<T>>",
        prompt:
          "Jelaskan dengan bahasamu sendiri: (1) perbedaan Rc<RefCell<T>> dan Arc<Mutex<T>> serta kapan masing-masing dipilih; (2) arti Send dan Sync secara intuitif; (3) mengapa Arc<Mutex<T>> tetap tidak menghilangkan risiko deadlock. Sertakan satu contoh use case untuk masing-masing pola.",
        xp: 20,
        minLength: 60,
        placeholder: "Tuliskan perbandingan Rc<RefCell<T>> dan Arc<Mutex<T>>, Send/Sync, dan risiko deadlock...",
        checklist: [
          "Menyebut Rc<RefCell<T>> untuk berbagi dan mengubah data dalam satu thread, dengan pinjaman diperiksa saat runtime",
          "Menyebut Arc<Mutex<T>> untuk berbagi dan mengubah data antar-thread, dengan kunci eksklusif saat runtime",
          "Menjelaskan Send (kepemilikan boleh pindah thread) dan Sync (referensi bersama aman antar-thread)",
          "Menjelaskan bahwa Mutex hanya melindungi akses data; deadlock terjadi karena urutan penguncian atau menahan beberapa lock",
          "Menyebut satu contoh use case yang masuk akal, misalnya graf/observer untuk RefCell atau penghitung bersama untuk Arc<Mutex>",
        ],
        sampleAnswer:
          "Rc<RefCell<T>> dipakai saat beberapa bagian dalam satu thread perlu berbagi data yang sama dan mengubahnya, misalnya node graf yang saling merujuk atau state observer. Rc menghitung pemilik tanpa atomik, dan RefCell memeriksa aturan pinjam saat program berjalan sehingga pelanggaran menyebabkan panic. Arc<Mutex<T>> dipakai saat beberapa thread perlu berbagi dan mengubah data, misalnya penghitung total dari banyak worker: Arc memakai penghitung atomik dan Mutex memastikan hanya satu thread memegang guard pada satu waktu. Send berarti nilai boleh dipindahkan kepemilikannya ke thread lain; Sync berarti referensi &T boleh dipakai bersama dari beberapa thread. Mutex hanya mencegah akses data bersamaan, bukan merancang urutan kerja: jika thread A memegang lock 1 lalu meminta lock 2 sementara thread B memegang lock 2 lalu meminta lock 1, keduanya menunggu selamanya. Karena itu kita menetapkan urutan penguncian yang konsisten, melepas guard secepatnya, atau memakai channel.",
      },
      {
        id: "m14-mastery-1",
        kind: "quiz",
        stage: "mastery",
        title: "Mastery check · Send dan Sync",
        prompt: "Pernyataan mana yang PALING tepat tentang Send dan Sync?",
        xp: 30,
        options: [
          "Send berarti kepemilikan nilai boleh dipindahkan ke thread lain; Sync berarti referensi &T boleh dibagikan ke beberapa thread; Rc bukan Send maupun Sync, sedangkan Arc Send dan Sync bila T memenuhi syarat",
          "Send berarti nilai boleh diubah dari beberapa thread; Sync berarti nilai tidak boleh diubah sama sekali",
          "Semua tipe di Rust otomatis Send dan Sync, termasuk Rc dan RefCell",
          "Sync hanya berlaku untuk tipe primitif, sedangkan struct tidak pernah Sync",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Send soal memindahkan kepemilikan; Sync soal berbagi referensi. Rc dan RefCell dirancang untuk single-thread; Arc aman dibagi bila T Send + Sync.",
          "Mengubah dari beberapa thread membutuhkan sinkronisasi internal seperti Mutex; itu bukan definisi Send/Sync.",
          "Rc dan RefCell sengaja tidak Sync (Rc juga tidak Send) justru untuk mencegah pemakaian lintas-thread yang tidak aman.",
          "Banyak struct buatan pengguna otomatis Sync bila semua field-nya Sync; auto trait ini tidak terbatas pada primitif.",
        ],
        explanation:
          "Send: kepemilikan nilai bisa dipindahkan ke thread lain. Sync: &T aman dibagikan ke beberapa thread. Keduanya auto trait; Rc dan RefCell tidak Sync, sedangkan Arc<T> dan Mutex<T> memenuhi syarat bila parameter tipe-nya memenuhi Send/Sync yang sesuai.",
      },
      {
        id: "m14-mastery-2",
        kind: "prediction",
        stage: "mastery",
        title: "Mastery check · Arc<Mutex<Vec>> dan join",
        prompt: "Apa keluaran program ini?",
        xp: 30,
        language: "rust",
        code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let data = Arc::new(Mutex::new(vec![1, 2, 3]));
    let salinan = Arc::clone(&data);
    let handle = thread::spawn(move || {
        salinan.lock().unwrap().push(4);
    });
    handle.join().unwrap();

    let isi = data.lock().unwrap();
    println!("{:?}", *isi);
    println!("{}", Arc::strong_count(&data));
}`,
        requireReason: true,
        options: [
          "[1, 2, 3, 4] lalu 1",
          "[1, 2, 3] lalu 2",
          "[4, 1, 2, 3] lalu 1",
          "Gagal compile karena Vec tidak bisa berada di dalam Mutex",
        ],
        correctIndex: 0,
        optionFeedback: [
          "Tepat. Worker mendorong 4 ke Vec yang sama; setelah join, isinya [1, 2, 3, 4]. Salinan Arc di worker sudah di-drop, sehingga strong_count tinggal 1.",
          "join menunggu worker selesai, jadi push(4) pasti sudah terjadi sebelum dicetak.",
          "push menambahkan di akhir Vec, bukan di awal.",
          "Vec bisa berada di dalam Mutex; Mutex melindungi data apa pun yang Send.",
        ],
        explanation:
          "Arc memungkinkan main dan worker berbagi Vec yang sama; Mutex menjaga push(4) terjadi eksklusif. join memastikan worker selesai. Setelah worker berakhir, salinan Arc di dalamnya di-drop sehingga strong_count(&data) bernilai 1, dan isi Vec adalah [1, 2, 3, 4].",
      },
    ],
    reflection: {
      prompt:
        "Ceritakan bagaimana kamu akan memilih antara channel (message passing) dan Arc<Mutex<T>> (shared state) untuk sebuah fitur konkuren. Jelaskan juga satu skenario deadlock yang mungkin terjadi pada desainmu dan bagaimana kamu mencegahnya, serta mengapa Rc<RefCell<T>> tidak bisa dipakai di sana.",
      placeholder: "Tuliskan pilihan sinkronisasi, skenario deadlock, pencegahannya, dan alasan Rc/RefCell tidak cocok...",
      minLength: 50,
    },
    reviews: [
      {
        conceptId: "m14.smart-pointer",
        label: "Box, Rc, dan Arc",
        activity: {
          id: "review-m14-smart-pointer",
          kind: "quiz",
          stage: "review",
          title: "Review · Memilih smart pointer",
          prompt: "Kamu ingin beberapa thread berbagi kepemilikan data yang sama tanpa menyalinnya, dan untuk sementara hanya membacanya. Smart pointer mana yang tepat?",
          xp: 6,
          options: [
            "Box<T>, karena menyimpan data di heap",
            "Arc<T>, karena penghitung pemiliknya atomik sehingga aman dibagikan antar-thread",
            "Rc<T>, karena menghitung pemilik dengan cepat",
            "&T tanpa wadah, karena referensi selalu bisa dikirim ke thread",
          ],
          optionFeedback: [
            "Box hanya punya satu pemilik; berbagi kepemilikan membutuhkan penghitung referensi.",
            "Tepat. Arc adalah reference-counted pointer yang aman untuk kepemilikan bersama antar-thread.",
            "Rc memakai penghitung non-atomik dan tidak boleh dipakai lintas-thread.",
            "&T hanya valid selama pemiliknya hidup dan harus memenuhi aturan Send/Sync; ia bukan mekanisme kepemilikan bersama yang bisa disimpan di banyak thread tanpa masa hidup jelas.",
          ],
          correctIndex: 1,
          explanation:
            "Arc<T> menyediakan kepemilikan bersama antar-thread lewat penghitung atomik; untuk berbagi hanya-baca, Arc saja sudah cukup. Jika perlu mutasi, gunakan Arc<Mutex<T>> atau Arc<RwLock<T>>.",
        },
      },
      {
        conceptId: "m14.thread-channel",
        label: "Thread dan channel",
        activity: {
          id: "review-m14-channel",
          kind: "quiz",
          stage: "review",
          title: "Review · Channel selesai",
          prompt: "Kapan loop for pesan in rx pada mpsc::channel() berhenti?",
          xp: 6,
          options: [
            "Setelah menerima satu pesan",
            "Saat semua Sender (termasuk salinan asli) sudah di-drop dan tidak ada lagi pesan tersisa",
            "Saat worker pertama selesai, meskipun pengirim lain masih hidup",
            "Hanya jika kita memanggil rx.close() sebelum loop",
          ],
          optionFeedback: [
            "Loop berlanjut untuk setiap pesan sampai channel ditutup.",
            "Tepat. Channel ditutup saat semua Sender di-drop; setelah pesan terakhir habis, iterasi berhenti.",
            "Satu pengirim yang masih hidup membuat channel tetap terbuka.",
            "rx.close() bukan syarat; iterasi berhenti normal saat semua Sender di-drop.",
          ],
          correctIndex: 1,
          explanation:
            "rx sebagai iterator membaca pesan sampai semua Sender di-drop. Karena itu, setelah clone tx ke worker, tx asli di main harus di-drop agar loop tidak menunggu selamanya.",
        },
      },
    ],
  }),
];
