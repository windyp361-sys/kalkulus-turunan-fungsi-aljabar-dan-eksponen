/* =========================================================
   KALKULUS
   KELOMPOK 3
   TURUNAN FUNGSI ALJABAR DAN EKSPONEN

   FITUR:
   1. Navigasi halaman
   2. Kalkulator fungsi matematika
   3. Turunan pertama
   4. Turunan kedua
   5. Evaluasi fungsi
   6. Notasi matematika MathJax
   7. Latihan soal
   8. Penyimpanan soal
========================================================= */


/* =========================================================
   1. VARIABEL UTAMA
========================================================= */

const $ = id => document.getElementById(id);

const KUNCI_SOAL = "kalkulus_kelompok3_soal_v1";

let daftarSoal = [];


/* =========================================================
   2. DATABASE SOAL AWAL
========================================================= */

const soalAwal = [
    {
        pertanyaan: "Turunan dari f(x) = x³ adalah ...",
        opsi: [
            "3x²",
            "2x",
            "x²",
            "3x"
        ],
        jawaban: "A"
    },
    {
        pertanyaan: "Turunan dari f(x) = eˣ adalah ...",
        opsi: [
            "xeˣ",
            "eˣ",
            "e",
            "1"
        ],
        jawaban: "B"
    },
    {
        pertanyaan: "Turunan dari f(x) = 5x² adalah ...",
        opsi: [
            "5x",
            "10x",
            "10",
            "x²"
        ],
        jawaban: "B"
    }
];


/* =========================================================
   3. FUNGSI FORMAT ANGKA
========================================================= */

function formatAngka(nilai) {

    if (
        typeof nilai !== "number" ||
        !Number.isFinite(nilai)
    ) {
        return "Tidak terdefinisi";
    }

    return Number(nilai.toFixed(8)).toString();
}


/* =========================================================
   4. MENAMPILKAN ERROR
========================================================= */

function tampilkanError(pesan) {

    const hasil = $("hasil");

    if (!hasil) return;

    if (window.MathJax && MathJax.typesetClear) {
        MathJax.typesetClear([hasil]);
    }

    hasil.innerHTML = `
        <div class="hasil-bagian error">
            <h4>Terjadi Kesalahan</h4>
            <p id="pesanError"></p>
        </div>
    `;

    $("pesanError").textContent = pesan;
}


/* =========================================================
   5. KONVERSI FUNGSI KE LATEX
========================================================= */

function keLatex(node) {

    return node.toTex({
        parenthesis: "keep"
    });
}


/* =========================================================
   6. RENDER MATEMATIKA
========================================================= */

function renderMatematika(elemen) {

    if (
        window.MathJax &&
        MathJax.typesetPromise
    ) {

        MathJax.typesetPromise([elemen])
            .catch(error => {
                console.error("MathJax Error:", error);
            });

    }
}


/* =========================================================
   7. NAVIGASI HALAMAN
========================================================= */

function bukaHalaman(id, tombol) {

    // Sembunyikan semua halaman
    document.querySelectorAll(".halaman").forEach(halaman => {
        halaman.classList.remove("aktif");
    });

    // Tampilkan halaman tujuan
    const halamanTujuan = $(id);

    if (halamanTujuan) {
        halamanTujuan.classList.add("aktif");
    }

    // Atur tombol menu
    document.querySelectorAll(".menu").forEach(menu => {
        menu.classList.remove("active");
    });

    if (tombol) {
        tombol.classList.add("active");
    }

    // Kembali ke bagian atas
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =========================================================
   8. INPUT CONTOH FUNGSI
========================================================= */

function isiContoh(rumus) {

    const input = $("fungsiInput");

    if (!input) return;

    input.value = rumus;

    input.focus();
}


/* =========================================================
   9. RESET KALKULATOR
========================================================= */

function resetKalkulator() {

    const input = $("fungsiInput");
    const titik = $("titikA");
    const hasil = $("hasil");

    if (input) {
        input.value = "";
    }

    if (titik) {
        titik.value = "2";
    }

    if (hasil) {

        if (window.MathJax && MathJax.typesetClear) {
            MathJax.typesetClear([hasil]);
        }

        hasil.innerHTML = `
            <p>Hasil analisis fungsi akan muncul di sini.</p>
        `;
    }
}


/* =========================================================
   10. VALIDASI STRUKTUR FUNGSI
========================================================= */

function validasiNode(node) {

    // Konstanta angka
    if (node.isConstantNode) {
        return true;
    }

    // Variabel yang diizinkan
    if (node.isSymbolNode) {

        return [
            "x",
            "e"
        ].includes(node.name);
    }

    // Tanda kurung
    if (node.isParenthesisNode) {
        return validasiNode(node.content);
    }

    // Fungsi matematika
    if (node.isFunctionNode) {

        const namaFungsi = node.fn.name;

        if (
            !["sqrt", "exp"].includes(namaFungsi)
        ) {
            return false;
        }

        return node.args.every(validasiNode);
    }

    // Operator matematika
    if (node.isOperatorNode) {

        const operatorDiizinkan = [
            "+",
            "-",
            "*",
            "/",
            "^"
        ];

        if (!operatorDiizinkan.includes(node.op)) {
            return false;
        }

        return node.args.every(validasiNode);
    }

    return false;
}


/* =========================================================
   11. VALIDASI BASIS EKSPONEN
========================================================= */

function validasiBasis(node) {

    if (
        !node.isOperatorNode ||
        node.op !== "^"
    ) {
        return true;
    }

    const basis = node.args[0];
    const pangkat = node.args[1];

    // Basis e diperbolehkan
    if (
        basis.isSymbolNode &&
        basis.name === "e"
    ) {
        return true;
    }

    // Basis berupa konstanta angka
    if (basis.isConstantNode) {

        const nilaiBasis = Number(basis.value);

        // Pangkat variabel membutuhkan basis positif
        if (
            !pangkat.isConstantNode &&
            nilaiBasis <= 0
        ) {
            return false;
        }

        return true;
    }

    // Bentuk aljabar x^n
    if (pangkat.isConstantNode) {

        const nilaiPangkat = Number(pangkat.value);

        return (
            Number.isInteger(nilaiPangkat) ||
            nilaiPangkat === 0.5
        );
    }

    return false;
}


function periksaBasis(node) {

    if (
        node.isOperatorNode &&
        node.op === "^"
    ) {

        if (!validasiBasis(node)) {

            throw new Error(
                "Basis eksponen harus lebih besar dari nol. Periksa kembali fungsi yang dimasukkan."
            );

        }
    }

    if (node.args) {
        node.args.forEach(periksaBasis);
    }

    if (node.content) {
        periksaBasis(node.content);
    }
}


/* =========================================================
   12. MESIN KALKULATOR TURUNAN
========================================================= */

function hitungTurunan() {

    const input = $("fungsiInput");
    const titikInput = $("titikA");

    if (!input || !titikInput) return;

    const rumus = input.value.trim();

    const titik = Number(titikInput.value);

    // Validasi input kosong
    if (!rumus) {

        tampilkanError(
            "Masukkan fungsi matematika terlebih dahulu."
        );

        return;
    }

    // Validasi titik evaluasi
    if (
        titikInput.value.trim() === "" ||
        !Number.isFinite(titik)
    ) {

        tampilkanError(
            "Masukkan titik evaluasi yang valid."
        );

        return;
    }

    // Memastikan Math.js tersedia
    if (typeof math === "undefined") {

        tampilkanError(
            "Math.js belum berhasil dimuat. Periksa koneksi internet."
        );

        return;
    }

    try {

        /* ---------------------------------------------
           LANGKAH 1: MEMBACA FUNGSI
        --------------------------------------------- */

        const fungsi = math.parse(rumus);


        /* ---------------------------------------------
           LANGKAH 2: VALIDASI FUNGSI
        --------------------------------------------- */

        if (!validasiNode(fungsi)) {

            throw new Error(
                "Fungsi mengandung simbol atau operasi yang belum didukung."
            );

        }


        /* ---------------------------------------------
           LANGKAH 3: VALIDASI BASIS
        --------------------------------------------- */

        periksaBasis(fungsi);


        /* ---------------------------------------------
           LANGKAH 4: TURUNAN PERTAMA
        --------------------------------------------- */

        const turunanPertama = math.derivative(
            fungsi,
            "x"
        );


        /* ---------------------------------------------
           LANGKAH 5: TURUNAN KEDUA
        --------------------------------------------- */

        const turunanKedua = math.derivative(
            turunanPertama,
            "x"
        );


        /* ---------------------------------------------
           LANGKAH 6: PENYEDERHANAAN
        --------------------------------------------- */

        let f1 = turunanPertama;
        let f2 = turunanKedua;

        try {

            f1 = math.simplify(turunanPertama);

            f2 = math.simplify(turunanKedua);

        } catch (error) {

            console.warn(
                "Penyederhanaan tidak dilakukan:",
                error
            );

        }


        /* ---------------------------------------------
           LANGKAH 7: KOMPILASI FUNGSI
        --------------------------------------------- */

        const fungsiHitung = fungsi.compile();

        const turunanHitung = f1.compile();

        const turunanKeduaHitung = f2.compile();


        /* ---------------------------------------------
           LANGKAH 8: EVALUASI
        --------------------------------------------- */

        const nilaiFungsi = fungsiHitung.evaluate({
            x: titik
        });

        const nilaiTurunan = turunanHitung.evaluate({
            x: titik
        });

        const nilaiTurunanKedua = turunanKeduaHitung.evaluate({
            x: titik
        });


        /* ---------------------------------------------
           LANGKAH 9: VALIDASI HASIL
        --------------------------------------------- */

        const semuaNilai = [
            nilaiFungsi,
            nilaiTurunan,
            nilaiTurunanKedua
        ];

        if (
            !semuaNilai.every(nilai =>
                typeof nilai === "number" &&
                Number.isFinite(nilai)
            )
        ) {

            throw new Error(
                "Fungsi tidak menghasilkan nilai real yang valid pada titik tersebut."
            );

        }


        /* ---------------------------------------------
           LANGKAH 10: TAMPILKAN HASIL
        --------------------------------------------- */

        tampilkanHasil({

            fungsi: keLatex(fungsi),

            turunanPertama: keLatex(f1),

            turunanKedua: keLatex(f2),

            titik: titik,

            nilaiFungsi: nilaiFungsi,

            nilaiTurunan: nilaiTurunan,

            nilaiTurunanKedua: nilaiTurunanKedua

        });

    } catch (error) {

        console.error(
            "Kesalahan kalkulator:",
            error
        );

        tampilkanError(
            error.message || "Fungsi tidak dapat dihitung."
        );

    }
}


/* =========================================================
   13. MENAMPILKAN HASIL KALKULATOR
========================================================= */

function tampilkanHasil(data) {

    const hasil = $("hasil");

    if (!hasil) return;

    // Bersihkan MathJax sebelumnya
    if (window.MathJax && MathJax.typesetClear) {
        MathJax.typesetClear([hasil]);
    }

    hasil.innerHTML = `

        <h3>Hasil Analisis Fungsi</h3>

        <div class="hasil-bagian">

            <h4>1. Fungsi Awal</h4>

            <p>
                \\[
                    f(x) = ${data.fungsi}
                \\]
            </p>

        </div>


        <div class="hasil-bagian">

            <h4>2. Turunan Pertama</h4>

            <p>
                \\[
                    f'(x) = ${data.turunanPertama}
                \\]
            </p>

        </div>


        <div class="hasil-bagian">

            <h4>3. Turunan Kedua</h4>

            <p>
                \\[
                    f''(x) = ${data.turunanKedua}
                \\]
            </p>

        </div>


        <div class="hasil-bagian">

            <h4>4. Evaluasi Pada Titik</h4>

            <p>
                \\[
                    x = ${data.titik}
                \\]
            </p>

            <p>
                \\[
                    f(${data.titik}) =
                    ${formatAngka(data.nilaiFungsi)}
                \\]
            </p>

            <p>
                \\[
                    f'(${data.titik}) =
                    ${formatAngka(data.nilaiTurunan)}
                \\]
            </p>

            <p>
                \\[
                    f''(${data.titik}) =
                    ${formatAngka(data.nilaiTurunanKedua)}
                \\]
            </p>

        </div>


        <div class="hasil-bagian">

            <h4>5. Kesimpulan</h4>

            <p>
                Fungsi berhasil dianalisis.
                Turunan pertama dan kedua telah diperoleh
                melalui diferensiasi simbolik.
            </p>

        </div>

    `;

    renderMatematika(hasil);
}


/* =========================================================
   14. MEMUAT SOAL DARI LOCAL STORAGE
========================================================= */

function muatSoal() {

    try {

        const data = localStorage.getItem(KUNCI_SOAL);

        if (data) {

            daftarSoal = JSON.parse(data);

            if (!Array.isArray(daftarSoal)) {
                throw new Error("Format penyimpanan soal tidak valid.");
            }

            // Menyesuaikan jawaban lama yang menggunakan angka
            daftarSoal.forEach(soal => {

                if (
                    Number.isInteger(soal.jawaban) &&
                    soal.jawaban >= 0 &&
                    soal.jawaban <= 3
                ) {

                    soal.jawaban = ["A", "B", "C", "D"][
                        soal.jawaban
                    ];

                }

            });

        } else {

            daftarSoal = soalAwal.map(soal => ({
                ...soal,
                opsi: [...soal.opsi]
            }));

            simpanSoal();

        }

    } catch (error) {

        console.error(
            "Gagal memuat soal:",
            error
        );

        daftarSoal = soalAwal.map(soal => ({
            ...soal,
            opsi: [...soal.opsi]
        }));

    }
}


/* =========================================================
   15. MENYIMPAN SOAL
========================================================= */

function simpanSoal() {

    try {

        localStorage.setItem(
            KUNCI_SOAL,
            JSON.stringify(daftarSoal)
        );

    } catch (error) {

        console.error(
            "Gagal menyimpan soal:",
            error
        );

        tampilkanPesanSoal(
            "Soal gagal disimpan di browser.",
            false
        );

    }
}


/* =========================================================
   16. MENAMBAHKAN SOAL BARU
========================================================= */

function tambahSoal() {

    const pertanyaan = $("inputPertanyaan");

    const opsiA = $("opsiA");
    const opsiB = $("opsiB");
    const opsiC = $("opsiC");
    const opsiD = $("opsiD");

    const jawaban = $("jawabanBenar");

    if (
        !pertanyaan ||
        !opsiA ||
        !opsiB ||
        !opsiC ||
        !opsiD ||
        !jawaban
    ) {
        return;
    }

    const teksPertanyaan = pertanyaan.value.trim();

    const opsi = [
        opsiA.value.trim(),
        opsiB.value.trim(),
        opsiC.value.trim(),
        opsiD.value.trim()
    ];

    const kunci = jawaban.value;

    if (!teksPertanyaan) {

        tampilkanPesanSoal(
            "Pertanyaan belum diisi.",
            false
        );

        return;
    }

    if (opsi.some(item => !item)) {

        tampilkanPesanSoal(
            "Semua pilihan jawaban harus diisi.",
            false
        );

        return;
    }

    if (!["A", "B", "C", "D"].includes(kunci)) {

        tampilkanPesanSoal(
            "Pilih kunci jawaban yang benar.",
            false
        );

        return;
    }

    daftarSoal.push({

        pertanyaan: teksPertanyaan,

        opsi: opsi,

        jawaban: kunci

    });

    simpanSoal();

    tampilkanDaftarSoal();

    tampilkanLatihan();

    // Kosongkan form
    pertanyaan.value = "";

    opsiA.value = "";
    opsiB.value = "";
    opsiC.value = "";
    opsiD.value = "";

    jawaban.value = "A";

    tampilkanPesanSoal(
        "Soal berhasil ditambahkan.",
        true
    );
}


/* =========================================================
   17. MENAMPILKAN PESAN SOAL
========================================================= */

function tampilkanPesanSoal(pesan, sukses) {

    const elemen = $("pesanSoal");

    if (!elemen) return;

    elemen.textContent = pesan;

    elemen.className = sukses
        ? "pesan-soal sukses"
        : "pesan-soal error";
}


/* =========================================================
   18. MENAMPILKAN DAFTAR SOAL
========================================================= */

function tampilkanDaftarSoal() {

    const daftar = $("daftarSoal");

    if (!daftar) return;

    daftar.innerHTML = "";

    if (daftarSoal.length === 0) {

        daftar.textContent = "Belum ada soal.";

    }

    daftarSoal.forEach((soal, index) => {

        const item = document.createElement("div");

        item.className = "item-soal";

        const teks = document.createElement("p");

        teks.textContent =
            `${index + 1}. ${soal.pertanyaan}`;

        const tombol = document.createElement("button");

        tombol.type = "button";

        tombol.textContent = "Hapus";

        tombol.addEventListener("click", () => {

            hapusSoal(index);

        });

        item.append(
            teks,
            tombol
        );

        daftar.appendChild(item);

    });

    const jumlah = $("jumlahSoal");

    if (jumlah) {

        jumlah.textContent =
            `${daftarSoal.length} soal`;

    }
}


/* =========================================================
   19. MENGHAPUS SOAL
========================================================= */

function hapusSoal(index) {

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= daftarSoal.length
    ) {
        return;
    }

    daftarSoal.splice(index, 1);

    simpanSoal();

    tampilkanDaftarSoal();

    tampilkanLatihan();

}


/* =========================================================
   20. MENAMPILKAN LATIHAN
========================================================= */

function tampilkanLatihan() {

    const area = $("areaLatihan");

    if (!area) return;

    area.innerHTML = "";

    if (daftarSoal.length === 0) {

        area.textContent =
            "Belum ada soal latihan.";

        return;
    }

    daftarSoal.forEach((soal, index) => {

        const kartu = document.createElement("div");

        kartu.className = "kartu-latihan";

        const pertanyaan = document.createElement("h4");

        pertanyaan.textContent =
            `${index + 1}. ${soal.pertanyaan}`;

        kartu.appendChild(pertanyaan);

        const huruf = ["A", "B", "C", "D"];

        soal.opsi.forEach((opsi, nomor) => {

            const label = document.createElement("label");

            const radio = document.createElement("input");

            radio.type = "radio";

            radio.name = `soal-${index}`;

            radio.value = huruf[nomor];

            label.append(
                radio,
                document.createTextNode(
                    ` ${huruf[nomor]}. ${opsi}`
                )
            );

            kartu.appendChild(label);

        });

        area.appendChild(kartu);

    });

}


/* =========================================================
   21. MEMERIKSA JAWABAN
========================================================= */

function periksaJawaban() {

    const feedback = $("feedback");

    if (!feedback) return;

    if (daftarSoal.length === 0) {

        feedback.textContent =
            "Belum ada soal yang dapat dikerjakan.";

        return;
    }

    let benar = 0;

    let terjawab = 0;

    daftarSoal.forEach((soal, index) => {

        const pilihan = document.querySelector(
            `input[name="soal-${index}"]:checked`
        );

        if (!pilihan) return;

        terjawab++;

        if (pilihan.value === soal.jawaban) {

            benar++;

        }

    });

    if (terjawab < daftarSoal.length) {

        feedback.textContent =
            `Kamu baru menjawab ${terjawab} dari ${daftarSoal.length} soal. Lengkapi semua jawaban terlebih dahulu.`;

        return;
    }

    const nilai =
        (benar / daftarSoal.length) * 100;

    feedback.innerHTML = `
        <h3>Hasil Latihan</h3>
        <p>Jawaban benar: ${benar} dari ${daftarSoal.length}</p>
        <p>Nilai: ${formatAngka(nilai)}</p>
    `;

}


/* =========================================================
   22. INISIALISASI APLIKASI
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    muatSoal();

    tampilkanDaftarSoal();

    tampilkanLatihan();

});


/* =========================================================
   23. HUBUNGKAN FUNGSI DENGAN HTML
========================================================= */

window.bukaHalaman = bukaHalaman;

window.isiContoh = isiContoh;

window.resetKalkulator = resetKalkulator;

window.hitungTurunan = hitungTurunan;

window.tambahSoal = tambahSoal;

window.hapusSoal = hapusSoal;

window.tampilkanLatihan = tampilkanLatihan;

window.periksaJawaban = periksaJawaban;

// ---------- Alat bantu langkah ----------
const normal=t=>t.replace(/\s+/g,'').replace(/exp\(/g,'e^(').replace(/e\^x/g,'e^(x)');
function seimbang(t){let d=0;for(const c of t){if(c==='(')d++;if(c===')'&&--d<0)return false;}return d===0;}
function lepasKurung(t){while(t[0]==='('&&t.endsWith(')')&&seimbang(t.slice(1,-1)))t=t.slice(1,-1);return t;}
function adaJumlah(t){let d=0;for(let i=0;i<t.length;i++){const c=t[i];if(c==='(')d++;else if(c===')')d--;else if(d===0&&i>0&&(c==='+'||c==='-')&&!'^*/'.includes(t[i-1]))return true;}return false;}
function turunanMath(t,n){try{let h=math.parse(t);for(let i=0;i<n;i++)h=math.derivative(h,'x');return math.simplify(h).toString();}catch(e){return null;}}

// ---------- Kalkulator gaya ALEKS: pratinjau, contoh, langkah ----------
(function(){
  let kolom=[...document.querySelectorAll('input')].find(i=>(i.placeholder||'').includes('Contoh'));
  if(!kolom)return;
  let tombol=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Hitung Turunan'));
  if(tombol)tombol.textContent='Turunkan';

  let gaya=document.createElement('style');
  gaya.textContent=`
    #pratinjauDaljex{font-size:18px;margin:14px 0 4px;color:#16233f}
    .chipContoh{background:#eef3ff;border:1px solid #c9d9fb;color:#2456c9;padding:8px 16px;border-radius:999px;font-size:14px;cursor:pointer;margin:6px 6px 0 0}
    .chipContoh:hover{background:#dbe7ff}
    #barisKedua{display:flex;align-items:center;gap:8px;margin:16px 0;font-size:15px;color:#16233f}
    .kotakLangkah{background:#f5f8ff;border-left:4px solid #2f6bff;border-radius:12px;padding:14px 18px;margin:10px 0;font-size:16px;line-height:1.6;color:#16233f;text-align:left}
  `;
  document.head.appendChild(gaya);

  function rapikan(teks){
    return teks.replace(/\^\(([^)]*)\)/g,'<sup>($1)</sup>')
               .replace(/\^([0-9a-zA-Z]+)/g,'<sup>$1</sup>')
               .replace(/\*/g,' · ');
  }

  let pratinjau=document.createElement('div');
  pratinjau.id='pratinjauDaljex';
  kolom.parentNode.insertBefore(pratinjau,kolom.nextSibling);

  function segarkanPratinjau(){
    pratinjau.innerHTML=kolom.value.trim()
      ? '<b>Pratinjau:</b> f(x) = '+rapikan(kolom.value.trim())
      : '';
  }
  kolom.addEventListener('input',segarkanPratinjau);
  segarkanPratinjau();

  const contoh=[
    ['polinom','3x^4 - 5x^2 + 7x - 2'],
    ['akar rantai','sqrt(x^2+1)'],
    ['rasional','(x+1)/(x-2)'],
    ['e^g(x)','e^(x^2)'],
    ['a^g(x)','2^(x^2+3x)'],
    ['hasil kali','x^2*e^(3x)'],
    ['hasil bagi','e^(2x)/(x+1)'],
    ['basis tidak sah','(-2)^x']
  ];
  let barisChip=document.createElement('div');
  contoh.forEach(([nama,isiSoal])=>{
    let chip=document.createElement('button');
    chip.className='chipContoh';
    chip.textContent=nama;
    chip.onclick=()=>{
      kolom.value=isiSoal;
      kolom.dispatchEvent(new Event('input',{bubbles:true}));
      kolom.focus();
    };
    barisChip.appendChild(chip);
  });
  pratinjau.parentNode.insertBefore(barisChip,pratinjau.nextSibling);

  let barisKedua=document.createElement('label');
  barisKedua.id='barisKedua';
  barisKedua.innerHTML='<input type="checkbox" id="cekKedua"> Hitung juga turunan kedua f\'\'(x)';
  if(tombol)tombol.parentNode.insertBefore(barisKedua,tombol);

  function buatLangkah(soal){
    let langkah=[];
    langkah.push('Identifikasi bentuk: f(x) = '+rapikan(soal)+'. Periksa basis eksponen (a &gt; 0) dan penyebut (≠ 0).');
    if(/^-?\(?-/.test(soal)&&soal.includes(')^'))langkah.push('Basis eksponennya negatif, jadi bentuk ini tidak sah untuk fungsi real. Basis a harus lebih dari 0.');
    if(soal.includes('sqrt'))langkah.push('Bentuk akar ditulis sebagai pangkat 1/2, lalu pakai aturan rantai: turunkan pangkatnya, kalikan turunan isi akar.');
    if(soal.includes('/'))langkah.push('Ada pembagian, pakai aturan hasil bagi: (u/v)\' = (u\'v − uv\') / v².');
    if(soal.includes('*'))langkah.push('Ada perkalian dua fungsi, pakai aturan hasil kali: (uv)\' = u\'v + uv\'.');
    if(/e\^/.test(soal))langkah.push('Ada e^g(x), turunannya e^g(x) · g\'(x). Jangan lupa kalikan turunan pangkatnya.');
    if(/[0-9]\^/.test(soal))langkah.push('Ada a^g(x) dengan a bilangan, turunannya a^g(x) · ln a · g\'(x). Muncul faktor ln a.');
    if(/[+-]/.test(soal.replace(/^\-/,'').replace(/\([^)]*\)/g,'')))langkah.push('Aturan jumlah/selisih: (u + v)\' = u\' + v\', turunkan tiap suku satu-satu.');
    langkah.push('Aturan pangkat: (x^n)\' = n·x^(n−1), dan turunan konstanta adalah 0.');
    langkah.push('Sederhanakan hasilnya, faktorkan suku yang sama bila bisa.');
    return langkah;
  }

  if(tombol){
    tombol.addEventListener('click',()=>{
      let soal=kolom.value.trim();
      setTimeout(()=>{
        document.querySelectorAll('.kotakLangkah').forEach(e=>e.remove());
        let hasil=[...document.querySelectorAll('div,p')].filter(e=>e.children.length<3&&e.textContent.includes("f'(x)")).pop();
        if(!hasil||!soal)return;
        let wadah=document.createElement('div');
        wadah.innerHTML='<div class="kotakLangkah"><b>Soal:</b> f(x) = '+rapikan(soal)+'</div>'+
          buatLangkah(soal).map((l,i)=>'<div class="kotakLangkah"><b>Langkah '+(i+1)+':</b> '+l+'</div>').join('');
        hasil.parentNode.insertBefore(wadah,hasil);
      },350);
    });
  }
})();
// ---------- Langkah demi langkah format dosen ----------
(function(){
  let kolom=[...document.querySelectorAll('input')].find(i=>(i.placeholder||'').includes('Contoh'));
  let tombol=[...document.querySelectorAll('button')].find(b=>['Turunkan','Hitung Turunan'].some(t=>b.textContent.includes(t)));
  if(!kolom||!tombol)return;

  let gaya=document.createElement('style');
  gaya.textContent=`
    #kotakFormat{border:1.5px solid #16233f;background:#fff;padding:20px 24px;margin:18px 0;font-family:Georgia,serif;font-size:18px;line-height:1.9;color:#16233f;text-align:left}
    #kotakFormat .judul{font-weight:bold}
  `;
  document.head.appendChild(gaya);

  const rapikan=t=>String(t??'?').replace(/\^\(([^)]*)\)/g,'<sup>($1)</sup>')
                    .replace(/\^(-?[0-9a-zA-Z]+)/g,'<sup>$1</sup>')
                    .replace(/\*/g,' · ')
                    .replace(/sqrt\(([^)]*)\)/g,'√($1)');
  const bersih=normal;

  function sukuPolinom(s){
    s=bersih(s).replace(/-/g,'+-');
    return s.split('+').filter(Boolean).map(t=>{
      let m=t.match(/^(-?\d*\.?\d*)\*?x(?:\^(-?\d+))?$/);
      if(m)return{koef:m[1]===''?1:m[1]==='-'?-1:Number(m[1]),pangkat:m[2]===undefined?1:Number(m[2]),asli:t};
      if(/^-?\d*\.?\d+$/.test(t))return{koef:Number(t),pangkat:0,asli:t};
      return null;
    });
  }
  const tulisSuku=(k,p)=>{
    if(k===0)return'0';
    let a=Math.abs(k)===1&&p!==0?'':String(Math.abs(k));
    if(p===0)return String(k);
    if(p===1)return (k<0?'-':'')+a+'x';
    return (k<0?'-':'')+a+'x^'+p;
  };
  function gabung(daftar){
    let hasil='';
    daftar.forEach(t=>{
      if(t==='0')return;
      if(!hasil)hasil=t;
      else hasil+=t.startsWith('-')?' - '+t.slice(1):' + '+t;
    });
    return hasil||'0';
  }
  function turunanPolinom(s){
    let daftar=sukuPolinom(s);
    if(daftar.includes(null))return null;
    return gabung(daftar.map(t=>t.pangkat===0?'0':tulisSuku(t.koef*t.pangkat,t.pangkat-1)));
  }
  function pisahAtas(s,op){
    let dalam=0;
    for(let i=s.length-1;i>0;i--){
      if(s[i]===')')dalam++;
      if(s[i]==='(')dalam--;
      if(dalam===0&&s[i]===op)return[s.slice(0,i),s.slice(i+1)];
    }
    return null;
  }
  function turunan(s){
    s=lepasKurung(bersih(s));
    let p=sukuPolinom(s);
    if(!p.includes(null))return turunanPolinom(s);
    if(adaJumlah(s))return null;
    const cek=(r,i)=>r&&seimbang(r[i])&&turunanPolinom(r[i])!==null?r:null;
    let m=s.match(/^e\^\((.+)\)$/);
    if(cek(m,1))return '('+turunanPolinom(m[1])+')e^('+m[1]+')';
    m=s.match(/^(\d+\.?\d*)\^\((.+)\)$/);
    if(cek(m,2))return '('+turunanPolinom(m[2])+')ln('+m[1]+')·'+m[1]+'^('+m[2]+')';
    m=s.match(/^sqrt\((.+)\)$/);
    if(cek(m,1))return '('+turunanPolinom(m[1])+')/(2√('+m[1]+'))';
    m=s.match(/^\((.+)\)\^(-?\d+)$/);
    if(cek(m,1))return m[2]+'('+m[1]+')^'+(Number(m[2])-1)+'·('+turunanPolinom(m[1])+')';
    let bagi=pisahAtas(s,'/');
    if(bagi)return '(('+turunan(bagi[0])+')('+bagi[1]+') - ('+bagi[0]+')('+turunan(bagi[1])+'))/('+bagi[1]+')^2';
    let kali=pisahAtas(s,'*');
    if(kali&&turunan(kali[0])!==null&&turunan(kali[1])!==null)return '('+turunan(kali[0])+')('+kali[1]+') + ('+kali[0]+')('+turunan(kali[1])+')';
    return null;
  }

  function buatLangkah(soal){
    let s=bersih(soal),langkah=[];
    let m=s.match(/^\(-(\d+)\)\^/);
    if(m){
      langkah.push('Periksa basis eksponen: a = −'+m[1]+'. Syarat basis eksponen adalah a &gt; 0.');
      langkah.push('Karena a = −'+m[1]+' ≤ 0, bentuk ini tidak terdefinisi sebagai fungsi real untuk semua x, jadi tidak diturunkan.');
      return{langkah,hasil:'tidak terdefinisi (basis a ≤ 0)'};
    }
    let p=sukuPolinom(s);
    if(p.includes(null)&&adaJumlah(s)){
      langkah.push('Turunkan tiap suku satu per satu dengan aturan jumlah/selisih, lalu jumlahkan.');
      return{langkah,hasil:turunanMath(s,1)};
    }
    if(!p.includes(null)){
      langkah.push('Gunakan aturan jumlah/selisih, turunkan tiap suku satu-satu dengan aturan pangkat (x<sup>n</sup>)\' = n·x<sup>n−1</sup>:');
      p.forEach(t=>{
        if(t.pangkat===0)langkah.push('turunan konstanta '+t.koef+' adalah 0.');
        else langkah.push('turunan '+rapikan(tulisSuku(t.koef,t.pangkat))+' adalah '+t.pangkat+' · '+rapikan(tulisSuku(t.koef,t.pangkat-1))+' = '+rapikan(tulisSuku(t.koef*t.pangkat,t.pangkat-1))+'.');
      });
      langkah.push('Jumlahkan semua turunan suku di atas.');
      return{langkah,hasil:turunanPolinom(s)};
    }
    m=s.match(/^(e|\d+\.?\d*)\^\((.+)\)$/);
    if(m&&seimbang(m[2])&&turunanPolinom(m[2])!==null){
      let a=m[1],g=m[2],dg=turunanPolinom(g);
      langkah.push('Misalkan u = '+rapikan(g)+', sehingga f(x) = '+(a==='e'?'e':a)+'<sup>u</sup>.');
      langkah.push('Turunkan u terhadap x: du/dx = '+rapikan(dg)+'.');
      langkah.push(a==='e'
        ? 'Turunkan fungsi luar terhadap u: d/du (e<sup>u</sup>) = e<sup>u</sup>.'
        : 'Turunkan fungsi luar terhadap u: d/du ('+a+'<sup>u</sup>) = '+a+'<sup>u</sup> · ln '+a+'.');
      langkah.push('Aturan rantai: f\'(x) = d/du · du/dx = '+(a==='e'?'e<sup>u</sup>':a+'<sup>u</sup> · ln '+a)+' · ('+rapikan(dg)+').');
      langkah.push('Substitusikan kembali u = '+rapikan(g)+'.');
      return{langkah,hasil:turunan(s)};
    }
    m=s.match(/^sqrt\((.+)\)$/);
    if(m&&seimbang(m[1])&&turunanPolinom(m[1])!==null){
      langkah.push('Tulis akar sebagai pangkat: √('+rapikan(m[1])+') = ('+rapikan(m[1])+')<sup>1/2</sup>.');
      langkah.push('Misalkan u = '+rapikan(m[1])+', maka du/dx = '+rapikan(turunanPolinom(m[1]))+'.');
      langkah.push('Aturan rantai: f\'(x) = (1/2)u<sup>−1/2</sup> · du/dx = ('+rapikan(turunanPolinom(m[1]))+') / (2√u).');
      langkah.push('Substitusikan kembali u = '+rapikan(m[1])+'.');
      return{langkah,hasil:turunan(s)};
    }
    m=s.match(/^\((.+)\)\^(-?\d+)$/);
    if(m&&seimbang(m[1])&&turunanPolinom(m[1])!==null){
      langkah.push('Misalkan u = '+rapikan(m[1])+', sehingga f(x) = u<sup>'+m[2]+'</sup>.');
      langkah.push('Turunkan u terhadap x: du/dx = '+rapikan(turunanPolinom(m[1]))+'.');
      langkah.push('Aturan rantai: f\'(x) = '+m[2]+'u<sup>'+(Number(m[2])-1)+'</sup> · du/dx.');
      langkah.push('Substitusikan kembali u = '+rapikan(m[1])+'.');
      return{langkah,hasil:turunan(s)};
    }
    let bagi=pisahAtas(s,'/');
    if(bagi){
      langkah.push('Misalkan u = '+rapikan(bagi[0])+' dan v = '+rapikan(bagi[1])+'.');
      langkah.push('Turunkan masing-masing: u\' = '+rapikan(turunan(bagi[0])||'?')+' dan v\' = '+rapikan(turunan(bagi[1])||'?')+'.');
      langkah.push('Aturan hasil bagi: f\'(x) = (u\'v − uv\') / v<sup>2</sup>.');
      langkah.push('Substitusikan u, v, u\', dan v\' ke rumus tersebut, lalu sederhanakan.');
      return{langkah,hasil:turunan(s)};
    }
    let kali=pisahAtas(s,'*');
    if(kali){
      langkah.push('Misalkan u = '+rapikan(kali[0])+' dan v = '+rapikan(kali[1])+'.');
      langkah.push('Turunkan masing-masing: u\' = '+rapikan(turunan(kali[0])||'?')+' dan v\' = '+rapikan(turunan(kali[1])||'?')+'.');
      langkah.push('Aturan hasil kali: f\'(x) = u\'v + uv\'.');
      langkah.push('Substitusikan u, v, u\', dan v\' ke rumus tersebut, lalu sederhanakan.');
      return{langkah,hasil:turunan(s)};
    }
    langkah.push('Identifikasi bentuk fungsi, lalu terapkan aturan turunan yang sesuai.');
    return{langkah,hasil:turunan(s)};
  }

  tombol.addEventListener('click',()=>{
    let soal=kolom.value.trim();
    if(!soal)return;
    setTimeout(()=>{
      document.querySelectorAll('.kotakLangkah,#kotakFormat').forEach(e=>e.remove());
      let hasilAsli=[...document.querySelectorAll('div,p')].filter(e=>e.textContent.includes("f'(x)")&&e.textContent.length<300).pop();
      let {langkah,hasil}=buatLangkah(soal);
      if(!hasil)hasil=turunanMath(soal,1);
      let kotak=document.createElement('div');
      kotak.id='kotakFormat';
      kotak.innerHTML='<div><span class="judul">Soal:</span> f(x) = '+rapikan(soal)+', tentukan f\'(x).</div>'+
        langkah.map((l,i)=>'<div><span class="judul">Langkah '+(i+1)+':</span> '+l+'</div>').join('')+
        '<div><span class="judul">Hasil akhir:</span> f\'(x) = '+rapikan(hasil||'?')+'.</div>';
      if(hasilAsli){hasilAsli.style.display='none';hasilAsli.parentNode.insertBefore(kotak,hasilAsli);}
      else tombol.parentNode.appendChild(kotak);
    },650);
  });
})();

// ---------- Tampilan kartu + turunan kedua, hapus analisis lama ----------
(function(){
  let kolom=[...document.querySelectorAll('input')].find(i=>(i.placeholder||'').includes('Contoh'));
  let tombol=[...document.querySelectorAll('button')].find(b=>['Turunkan','Hitung Turunan'].some(t=>b.textContent.includes(t)));
  if(!kolom||!tombol)return;

  let gaya=document.createElement('style');
  gaya.textContent=`
    #kotakFormat{border:none!important;background:transparent!important;padding:0!important;font-family:inherit!important}
    .kartuLangkah{background:#fff;border-radius:18px;padding:26px 30px;margin:18px 0;box-shadow:0 2px 10px rgba(22,35,63,.06);text-align:left}
    .kartuLangkah .judulKartu{color:#2f6bff;font-weight:700;font-size:17px;margin-bottom:18px}
    .kartuLangkah .isiKartu{text-align:center;font-family:Georgia,serif;font-size:20px;line-height:1.8;color:#16233f}
    .judulBesar{font-size:26px;font-weight:800;color:#16233f;margin:26px 0 4px}
  `;
  document.head.appendChild(gaya);

  const rapikan=t=>String(t??'?').replace(/\^\(([^)]*)\)/g,'<sup>($1)</sup>')
                    .replace(/\^(-?[0-9a-zA-Z]+)/g,'<sup>$1</sup>')
                    .replace(/\*/g,' · ');
  const bersih=normal;

  function sukuPolinom(s){
    return bersih(s).replace(/-/g,'+-').split('+').filter(Boolean).map(t=>{
      let m=t.match(/^(-?\d*\.?\d*)\*?x(?:\^(-?\d+))?$/);
      if(m)return{koef:m[1]===''?1:m[1]==='-'?-1:Number(m[1]),pangkat:m[2]===undefined?1:Number(m[2])};
      if(/^-?\d*\.?\d+$/.test(t))return{koef:Number(t),pangkat:0};
      return null;
    });
  }
  const tulisSuku=(k,p)=>{
    if(k===0)return'0';
    let a=Math.abs(k)===1&&p!==0?'':String(Math.abs(k));
    if(p===0)return String(k);
    if(p===1)return(k<0?'-':'')+a+'x';
    return(k<0?'-':'')+a+'x^'+p;
  };
  const gabung=d=>d.filter(t=>t!=='0').reduce((h,t)=>!h?t:h+(t.startsWith('-')?' - '+t.slice(1):' + '+t),'')||'0';
  function turunanPolinom(s){
    let d=sukuPolinom(s);
    if(d.includes(null))return null;
    return gabung(d.map(t=>t.pangkat===0?'0':tulisSuku(t.koef*t.pangkat,t.pangkat-1)));
  }

  function langkahKedua(soal,hasilKeduaLama){
    let s=bersih(soal),langkah=[],hasil=turunanMath(soal,2);
    let p=sukuPolinom(s);
    if(!p.includes(null)){
      let f1=turunanPolinom(s);
      langkah.push('Turunan kedua adalah turunan dari turunan pertama: f\'\'(x) = turunan dari '+rapikan(f1)+'.');
      sukuPolinom(f1).forEach(t=>{
        if(t.pangkat===0)langkah.push('turunan konstanta '+t.koef+' adalah 0.');
        else langkah.push('turunan '+rapikan(tulisSuku(t.koef,t.pangkat))+' adalah '+rapikan(tulisSuku(t.koef*t.pangkat,t.pangkat-1))+'.');
      });
      langkah.push('Jumlahkan semua turunan suku di atas.');
      hasil=turunanPolinom(f1);
      return{langkah,hasil};
    }
    let m=s.match(/^(e|\d+\.?\d*)\^\((.+)\)$/);
    if(m&&seimbang(m[2])&&turunanPolinom(m[2])!==null){
      let a=m[1],g=m[2],h=turunanPolinom(g),dh=turunanPolinom(h);
      let luar=a==='e'?'e<sup>('+rapikan(g)+')</sup>':a+'<sup>('+rapikan(g)+')</sup>';
      langkah.push('Turunan pertama berbentuk hasil kali: f\'(x) = ('+rapikan(h)+')'+(a==='e'?'':' · ln '+a)+' · '+luar+'.');
      langkah.push('Misalkan u = ('+rapikan(h)+')'+(a==='e'?'':' · ln '+a)+' dan v = '+luar+'.');
      langkah.push('Turunkan masing-masing: u\' = ('+rapikan(dh)+')'+(a==='e'?'':' · ln '+a)+' dan v\' = ('+rapikan(h)+')'+(a==='e'?'':' · ln '+a)+' · '+luar+'.');
      langkah.push('Aturan hasil kali: f\'\'(x) = u\'v + uv\'.');
      langkah.push('Substitusikan u, v, u\', dan v\', lalu faktorkan '+luar+(a==='e'?'':' · ln '+a)+'.');
      hasil=a==='e'
        ? '('+dh+' + ('+h+')^2)e^('+g+')'
        : '('+dh+' + ln('+a+')('+h+')^2)ln('+a+')·'+a+'^('+g+')';
      return{langkah,hasil};
    }
    langkah.push('Turunan kedua adalah turunan dari turunan pertama di atas, gunakan aturan yang sama sekali lagi pada f\'(x).');
    langkah.push('Turunkan tiap bagian f\'(x) satu-satu, lalu sederhanakan.');
    return{langkah,hasil};
  }

  tombol.addEventListener('click',()=>{
    let soal=kolom.value.trim();
    if(!soal)return;
    setTimeout(()=>{
      let kotak=document.getElementById('kotakFormat');
      if(!kotak)return;

      // ambil hasil turunan kedua dari analisis lama sebelum dihapus
      let elemenKedua=[...document.querySelectorAll('div,p')].filter(e=>e.textContent.includes("f''(x)")&&e.textContent.length<200).pop();
      let hasilKeduaLama=elemenKedua?elemenKedua.textContent.split('=').slice(1).join('=').trim():null;

      // hapus Hasil Analisis Fungsi lama
      let judulAnalisis=[...document.querySelectorAll('h1,h2,h3,div,p')].find(e=>e.children.length===0&&e.textContent.trim()==='Hasil Analisis Fungsi');
      if(judulAnalisis){
        let saudara=judulAnalisis.nextElementSibling;
        judulAnalisis.style.display='none';
        while(saudara){
          let berikut=saudara.nextElementSibling;
          if(!saudara.contains(kotak))saudara.style.display='none';
          saudara=berikut;
        }
      }

      // ubah isi kotak jadi kartu-kartu
      let baris=[...kotak.children].map(e=>e.innerHTML);
      let kartu=(judul,isi)=>'<div class="kartuLangkah"><div class="judulKartu">'+judul+'</div><div class="isiKartu">'+isi+'</div></div>';
      let html='<div class="judulBesar">Langkah-Langkah Pengerjaan</div>';
      baris.forEach((isi,i)=>{
        let cocok=isi.match(/<span class="judul">([^<]+)<\/span>\s*(.*)/s);
        let judul=cocok?cocok[1].replace(':',''):('Bagian '+(i+1));
        let badan=cocok?cocok[2]:isi;
        html+=kartu((i+1)+'. '+judul,badan);
      });

      if(document.getElementById('cekKedua')?.checked&&!/^\(-/.test(bersih(soal))){
        let {langkah,hasil}=langkahKedua(soal,hasilKeduaLama);
        html+='<div class="judulBesar">Turunan Kedua</div>';
        langkah.forEach((l,i)=>{
          html+=kartu((baris.length+i+1)+'. Langkah '+(i+1)+' (turunan kedua)',l);
        });
        if(hasil)html+=kartu((baris.length+langkah.length+1)+'. Hasil Turunan Kedua',"f''(x) = "+rapikan(hasil)+'.');
      }
      kotak.innerHTML=html;
    },1000);
  });
})();

// ---------- Perbaikan: sembunyikan error titik evaluasi + turunan kedua hasil bagi ----------
(function(){
  let kolom=[...document.querySelectorAll('input')].find(i=>(i.placeholder||'').includes('Contoh'));
  let tombol=[...document.querySelectorAll('button')].find(b=>['Turunkan','Hitung Turunan'].some(t=>b.textContent.includes(t)));
  if(!kolom||!tombol)return;

  const rapikan=t=>String(t??'?').replace(/\^\(([^)]*)\)/g,'<sup>($1)</sup>')
                    .replace(/\^(-?[0-9a-zA-Z]+)/g,'<sup>$1</sup>')
                    .replace(/\*/g,' · ');
  const bersih=normal;

  // polinom sebagai array koefisien, indeks = pangkat
  function keKoef(s){
    let hasil=[];
    bersih(s).replace(/-/g,'+-').split('+').filter(Boolean).forEach(t=>{
      let m=t.match(/^(-?\d*\.?\d*)\*?x(?:\^(-?\d+))?$/);
      if(m){let p=m[2]===undefined?1:Number(m[2]);hasil[p]=(hasil[p]||0)+(m[1]===''?1:m[1]==='-'?-1:Number(m[1]));}
      else if(/^-?\d*\.?\d+$/.test(t))hasil[0]=(hasil[0]||0)+Number(t);
    });
    return hasil;
  }
  function keTeks(k){
    let bagian=[];
    for(let p=k.length-1;p>=0;p--){
      let c=k[p]||0;if(!c)continue;
      let a=Math.abs(c)===1&&p!==0?'':String(Math.abs(c));
      bagian.push((c<0?'-':'')+a+(p===0?'':p===1?'x':'x^'+p));
    }
    return bagian.reduce((h,t)=>!h?t:h+(t.startsWith('-')?' - '+t.slice(1):' + '+t),'')||'0';
  }
  const turunKoef=k=>k.map((c,p)=>p===0?0:c*p).slice(1).concat([]);
  const kaliKoef=(a,b)=>{let h=[];a.forEach((ca,pa)=>b.forEach((cb,pb)=>{h[pa+pb]=(h[pa+pb]||0)+ca*cb;}));return h;};
  const kurangKoef=(a,b)=>{let h=[];for(let i=0;i<Math.max(a.length,b.length);i++)h[i]=(a[i]||0)-(b[i]||0);return h;};
  const kaliAngka=(k,n)=>k.map(c=>c*n);

  function pisahAtas(s,op){
    let dalam=0;
    for(let i=s.length-1;i>0;i--){
      if(s[i]===')')dalam++;
      if(s[i]==='(')dalam--;
      if(dalam===0&&s[i]===op)return[s.slice(0,i),s.slice(i+1)];
    }
    return null;
  }
  const kupas=s=>s.startsWith('(')&&s.endsWith(')')?s.slice(1,-1):s;

  tombol.addEventListener('click',()=>{
    let soal=kolom.value.trim();
    if(!soal)return;
    setTimeout(()=>{
      // sembunyikan kotak error titik evaluasi
      [...document.querySelectorAll('div')].forEach(e=>{
        if(e.textContent.includes('Terjadi Kesalahan')&&e.textContent.length<200)e.style.display='none';
      });

      let bagi=pisahAtas(bersih(soal),'/');
      if(!bagi)return;
      let uTeks=kupas(bagi[0]),vTeks=kupas(bagi[1]);
      const poli=t=>t.replace(/-/g,'+-').split('+').filter(Boolean).every(x=>/^-?(\d*\.?\d*\*?x(\^\d+)?|\d*\.?\d+)$/.test(x));

      if(!poli(uTeks)||!poli(vTeks))return;

      let u=keKoef(uTeks),v=keKoef(vTeks);
      let du=turunKoef(u),dv=turunKoef(v);
      let w=kurangKoef(kaliKoef(du,v),kaliKoef(u,dv));       // pembilang f'
      let dw=turunKoef(w);
      let pembilang2=kurangKoef(kaliKoef(dw,v),kaliAngka(kaliKoef(w,dv),2));

      let judul=[...document.querySelectorAll('.judulBesar')].find(e=>e.textContent.includes('Turunan Kedua'));
      if(!judul)return;
      let nomorAwal=[...document.querySelectorAll('.kartuLangkah')].length;
      let saudara=judul.nextElementSibling;
      while(saudara&&saudara.classList.contains('kartuLangkah')){
        let berikut=saudara.nextElementSibling;saudara.remove();saudara=berikut;
      }
      nomorAwal=[...document.querySelectorAll('.kartuLangkah')].length;

      const kartu=(judulKartu,isi)=>'<div class="kartuLangkah"><div class="judulKartu">'+judulKartu+'</div><div class="isiKartu">'+isi+'</div></div>';
      let langkah=[
        'Dari turunan pertama, pembilangnya adalah w = u\'v − uv\' = '+rapikan(keTeks(w))+', sehingga f\'(x) = ('+rapikan(keTeks(w))+') / ('+rapikan(vTeks)+')<sup>2</sup>.',
        'Turunkan w: w\' = '+rapikan(keTeks(dw))+'. Penyebutnya ('+rapikan(vTeks)+')<sup>2</sup> turunannya 2('+rapikan(vTeks)+')('+rapikan(keTeks(dv))+').',
        'Aturan hasil bagi lagi: f\'\'(x) = [w\'('+rapikan(vTeks)+')<sup>2</sup> − w · 2('+rapikan(vTeks)+')('+rapikan(keTeks(dv))+')] / ('+rapikan(vTeks)+')<sup>4</sup>.',
        'Faktorkan ('+rapikan(vTeks)+') dari pembilang, lalu coret dengan penyebut: f\'\'(x) = [w\'('+rapikan(vTeks)+') − 2w('+rapikan(keTeks(dv))+')] / ('+rapikan(vTeks)+')<sup>3</sup>.',
        'Substitusikan w = '+rapikan(keTeks(w))+' dan w\' = '+rapikan(keTeks(dw))+', lalu sederhanakan pembilangnya.'
      ];
      let html=langkah.map((l,i)=>kartu((nomorAwal+i+1)+'. Langkah '+(i+1)+' (turunan kedua)',l)).join('');
      html+=kartu((nomorAwal+langkah.length+1)+'. Hasil Turunan Kedua',
        "f''(x) = ("+rapikan(keTeks(pembilang2))+') / ('+rapikan(vTeks)+')<sup>3</sup>.');
      judul.insertAdjacentHTML('afterend',html);
    },1300);
  });
})();

// ---------- Ganti nama aplikasi jadi Kalkulus ALEKS ----------
(function(){
  document.title='Kalkulus ALEKS';
  let penjelajah=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let simpul;
  while(simpul=penjelajah.nextNode()){
    if(simpul.nodeValue.trim()==='Kalkulus'){
      simpul.nodeValue=simpul.nodeValue.replace('Kalkulus','Kalkulus ALEKS');
    }
  }
})();