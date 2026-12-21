// ===================================
// DATABASE CATATAN TRANSFER
// ===================================

let dbTransfer;
let catatanAktif = null;


// ===================================
// BUKA DATABASE
// ===================================

function bukaDatabaseTransfer() {

  return new Promise((resolve, reject) => {

    // Naikkan versi database menjadi 2
    const request = indexedDB.open("DatabaseTransfer", 2);

    request.onupgradeneeded = function(e) {

      const db = e.target.result;

      // Object store catatan (lama)
      if (!db.objectStoreNames.contains("catatan")) {

        db.createObjectStore("catatan", {
          keyPath: "id",
          autoIncrement: true
        });

      }

      // Object store pengembalian (baru)
      if (!db.objectStoreNames.contains("pengembalian")) {

        db.createObjectStore("pengembalian", {
          keyPath: "id",
          autoIncrement: true
        });

      }

    };

    request.onsuccess = function(e) {

      dbTransfer = e.target.result;

      dbTransfer.onversionchange = function() {
        dbTransfer.close();
      };

      console.log("Database Transfer berhasil dibuka");

      resolve(dbTransfer);

    };

    request.onerror = function(e) {

      console.error("Database gagal dibuka:", e.target.error);

      reject(e.target.error);

    };

  });

}

// ===================================
// SIMPAN CATATAN KE INDEXEDDB
// ===================================

function simpanCatatan(data) {

  return new Promise((resolve, reject) => {

    if (!dbTransfer) {
      reject(new Error("Database belum siap"));
      return;
    }

    const tx = dbTransfer.transaction("catatan", "readwrite");

    const store = tx.objectStore("catatan");

    const request = data.id
      ? store.put(data)
      : store.add(data);

    request.onsuccess = function() {

      if (!data.id) {
        data.id = request.result;
      }

    };

    tx.oncomplete = function() {

      console.log("Catatan berhasil disimpan:", data.id);

      resolve(data.id);

    };

    tx.onerror = function() {
      reject(tx.error);
    };

    tx.onabort = function() {
      reject(tx.error || new Error("Penyimpanan dibatalkan"));
    };

  });

}

// ===================================
// SIMPAN DATA PENGEMBALIAN
// ===================================

function simpanPengembalian(data) {
  
  return new Promise((resolve, reject) => {
    
    if (!dbTransfer) {
      reject(new Error("Database belum siap"));
      return;
    }
    
    const tx = dbTransfer.transaction("pengembalian", "readwrite");
    
    const store = tx.objectStore("pengembalian");
    
    const request = data.id ?
      store.put(data) :
      store.add(data);
    
    request.onsuccess = function() {
      
      if (!data.id) {
        data.id = request.result;
      }
      
    };
    
    tx.oncomplete = function() {
      
      console.log("Pengembalian berhasil disimpan:", data.id);
      
      resolve(data.id);
      
    };
    
    tx.onerror = function() {
      reject(tx.error);
    };
    
    tx.onabort = function() {
      reject(tx.error || new Error("Penyimpanan dibatalkan"));
    };
    
  });
  
}

// ===================================
// AMBIL SEMUA DATA PENGEMBALIAN
// ===================================

function ambilSemuaPengembalian() {
  
  return new Promise((resolve, reject) => {
    
    if (!dbTransfer) {
      reject(new Error("Database belum siap"));
      return;
    }
    
    const tx = dbTransfer.transaction("pengembalian", "readonly");
    
    const store = tx.objectStore("pengembalian");
    
    const request = store.getAll();
    
    request.onsuccess = function() {
      
      resolve(request.result || []);
      
    };
    
    request.onerror = function() {
      
      reject(request.error);
      
    };
    
  });
  
}

// ===================================
// HAPUS DATA PENGEMBALIAN
// ===================================

function hapusPengembalianDB(id) {
  
  return new Promise((resolve, reject) => {
    
    if (!dbTransfer) {
      reject(new Error("Database belum siap"));
      return;
    }
    
    const tx = dbTransfer.transaction("pengembalian", "readwrite");
    
    const store = tx.objectStore("pengembalian");
    
    store.delete(id);
    
    tx.oncomplete = function() {
      
      console.log("Pengembalian berhasil dihapus:", id);
      
      resolve();
      
    };
    
    tx.onerror = function() {
      reject(tx.error);
    };
    
    tx.onabort = function() {
      reject(tx.error || new Error("Penghapusan dibatalkan"));
    };
    
  });
  
}

// ===================================
// AMBIL SEMUA CATATAN
// ===================================

function ambilSemuaCatatan() {

  return new Promise((resolve, reject) => {

    const tx = dbTransfer.transaction("catatan", "readonly");

    const store = tx.objectStore("catatan");

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);

  });

}


// ===================================
// AMBIL SATU CATATAN
// ===================================

function ambilCatatan(id) {

  return new Promise((resolve, reject) => {

    const tx = dbTransfer.transaction("catatan", "readonly");

    const store = tx.objectStore("catatan");

    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);

  });

}


// ===================================
// HAPUS CATATAN DARI DATABASE
// ===================================

function hapusCatatanDB(id) {

  return new Promise((resolve, reject) => {

    const tx = dbTransfer.transaction("catatan", "readwrite");

    const store = tx.objectStore("catatan");

    store.delete(id);

    tx.oncomplete = () => resolve();

    tx.onerror = () => reject(tx.error);

    tx.onabort = () => reject(tx.error);

  });

}


// ===================================
// VARIABEL CATATAN AKTIF
// ===================================


// ===================================
// FORMAT RUPIAH
// ===================================

function formatRupiah(angka) {

  return "Rp" + Number(angka).toLocaleString("id-ID");

}

function formatAngka(angka) {
  const nilai = String(angka).replace(/\D/g, "");
  
  if (!nilai) return "";
  
  return new Intl.NumberFormat("id-ID").format(Number(nilai));
}


// ===================================
// FORMAT JUDUL CATATAN
// ===================================
// ===================================
// FORMAT JUDUL CATATAN
// ===================================

function buatJudulCatatan(tanggal = new Date()) {
  
  const hari = tanggal.toLocaleDateString("id-ID", {
    weekday: "long"
  });
  
  const tgl = tanggal.getDate();
  
  const bulan = tanggal.toLocaleDateString("id-ID", {
    month: "long"
  });
  
  const tahun = tanggal.getFullYear();
  
  const jam = tanggal.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  
  const kapital = teks =>
    teks.charAt(0).toUpperCase() + teks.slice(1);
  
  return `Transfer Hari ${kapital(hari)}, ${tgl} ${kapital(bulan)} ${tahun}, ${jam}`;
  
}

// ===================================
// BUAT JUDUL CATATAN UNIK
// ===================================

async function buatJudulCatatanUnik(tanggal, tanggalObjek) {
  
  const semuaCatatan = await ambilSemuaCatatan();
  
  const catatanTanggalIni = semuaCatatan.filter(
    item => item.tanggal === tanggal
  );
  
  const judulDasar = buatJudulCatatan(tanggalObjek);
  
  if (catatanTanggalIni.length === 0) {
    return judulDasar;
  }
  
  let nomor = catatanTanggalIni.length + 1;
  
  let judulBaru = `${judulDasar} (${nomor})`;
  
  const judulTersimpan = semuaCatatan.map(item => item.judul);
  
  while (judulTersimpan.includes(judulBaru)) {
    
    nomor++;
    
    judulBaru = `${judulDasar} (${nomor})`;
    
  }
  
  return judulBaru;
  
}


// ===================================
// SIMPAN CATATAN AKTIF
// ===================================

async function simpanCatatanAktif() {

  if (!catatanAktif) return;

  try {

    await simpanCatatan(catatanAktif);

  } catch(error) {

    alertCustom(
      "Gagal",
      "Gagal menyimpan catatan!"
    );

    throw error;

  }

}


// ===================================
// BUKA CATATAN TERAKHIR
// ===================================

async function bukaCatatanTerakhir() {

  const semuaCatatan = await ambilSemuaCatatan();

  if (semuaCatatan.length > 0) {

    // Ambil catatan dengan ID terbesar
    semuaCatatan.sort((a, b) => b.id - a.id);

    catatanAktif = semuaCatatan[0];

    // Pastikan struktur transaksi tersedia
    if (!Array.isArray(catatanAktif.transaksi)) {
      catatanAktif.transaksi = [];
    }
    
    // Pastikan struktur pengembalian tersedia
    if (!Array.isArray(catatanAktif.pengembalian)) {
      catatanAktif.pengembalian = [];
    }

    // Hitung ulang total
    hitungTotal();

    // Simpan kembali data yang sudah diperbaiki
    await simpanCatatanAktif();

  } else {

    // Buat catatan pertama
    const sekarang = new Date();

    const tanggal = [
      sekarang.getFullYear(),
      String(sekarang.getMonth() + 1).padStart(2, "0"),
      String(sekarang.getDate()).padStart(2, "0")
    ].join("-");

    catatanAktif = {
      judul: buatJudulCatatan(sekarang),
      tanggal: tanggal,
      transaksi: [],
      total: 0,
      pengembalian: []
    };

    // Langsung simpan ke IndexedDB
    await simpanCatatanAktif();

  }

  // Tampilkan judul
  document.getElementById("judulCatatan").value =
    catatanAktif.judul;

  // Tampilkan transaksi
  hitungTotal();

  renderTransaksi();

}

const inputNominal = document.getElementById("inputNominal");

inputNominal.addEventListener("input", function() {
  this.value = formatAngka(this.value);
});

// ===================================
// BUAT CATATAN BARU
// ===================================

async function buatCatatanBaru() {
  
  const oke = await alertCustom(
    "Buat Catatan Baru",
    "Simpan catatan ini dan buat catatan baru?",
    true,
    "konfirmasi"
  );
  
  if (!oke) return;
  
  try {
    
    // Simpan catatan yang sedang aktif
    await simpanCatatanAktif();
    
    // Ambil tanggal sekarang
    const sekarang = new Date();
    
    const tanggal = [
      sekarang.getFullYear(),
      String(sekarang.getMonth() + 1).padStart(2, "0"),
      String(sekarang.getDate()).padStart(2, "0")
    ].join("-");
    
    // Buat catatan baru
    catatanAktif = {
      judul: await buatJudulCatatanUnik(sekarang),
      tanggal: tanggal,
      transaksi: [],
      total: 0,
      pengembalian: []
    };
    
    // Simpan catatan baru
    await simpanCatatanAktif();
    
    // Tampilkan judul baru
    document.getElementById("judulCatatan").value =
      catatanAktif.judul;
    
    // Kosongkan daftar transaksi
    hitungTotal();
    
    renderTransaksi();
    
    // Kosongkan input nominal
    document.getElementById("inputNominal").value = "";
    
    alertCustom(
      "Berhasil",
      "Catatan baru berhasil dibuat!",
      false,
      "berhasil"
    );
    
  } catch (error) {
    
    alertCustom(
      "Gagal",
      "Gagal membuat catatan baru!"
    );
    
  }
  
}


// ===================================
// TAMBAH TRANSAKSI
// ===================================

async function tambahTransaksi() {

  const input = document.getElementById("inputNominal");

  const nominal = Number(input.value.replace(/\D/g, ""));

  if (!Number.isFinite(nominal) || nominal <= 0) {

    const oke = await alertCustom(
      "Wajib Isi Nominal",
      "Masukkan nominal transfer terlebih dahulu!"
    );
    
    if (!oke) return;

    input.focus();

    return;

  }

  if (!catatanAktif) {

    alertCustom(
      "Catatan Kosong",
      "Catatan belum tersedia! Mulai untukembuat catatan pertamamu"
    );

    return;

  }

  const sekarang = new Date();

  const jam = sekarang.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  catatanAktif.transaksi.push({
    jam: jam,
    nominal: nominal
  });

  hitungTotal();

  renderTransaksi(true);

  await simpanCatatanAktif();

  input.value = "";

  input.focus();

}


// ===================================
// HITUNG TOTAL
// ===================================

function hitungTotal() {

  if (!catatanAktif) return;

  catatanAktif.total = catatanAktif.transaksi.reduce(
    (total, item) => total + Number(item.nominal),
    0
  );

  document.getElementById("totalTransfer").textContent =
    formatRupiah(catatanAktif.total);

}


// ===================================
// TAMPILKAN TRANSAKSI
// ===================================

function renderTransaksi(gulirTerbaru = false) {

  const elDaftarTransaksi = document.querySelector(".daftar-transaksi");
  
  const container = document.getElementById("listTransaksi");

  container.innerHTML = "";

  if (!catatanAktif) return;

  catatanAktif.transaksi.forEach((item, index) => {

    const baris = document.createElement("div");
    
    baris.classList.add("baris-item");

    const informasi = document.createElement("div");
    
    informasi.classList.add("info");

    const teksJam = document.createElement("span");

    teksJam.innerHTML = `
      <i class="fa-regular fa-clock"></i>
      ${item.jam}`
    ;

    teksJam.style.color = "#718096";

    const teksNominal = document.createElement("strong");

    teksNominal.textContent = formatRupiah(item.nominal);

    informasi.append(teksJam, teksNominal);

    const aksi = document.createElement("div");
    
    aksi.classList.add("btn-aksi-item");

    const btnEdit = document.createElement("button");
    
    btnEdit.classList.add("btn-edit");

    btnEdit.innerHTML = `
      <i class="fa-solid fa-pen"></i>
    `;

    btnEdit.onclick = () => editTransaksi(index);

    const btnHapus = document.createElement("button");
    
    btnHapus.classList.add("btn-hapus");

    btnHapus.innerHTML = `
      <i class="fa-solid fa-trash-can"></i>
    `;

    btnHapus.onclick = () => hapusTransaksi(index);

    aksi.append(btnEdit, btnHapus);

    baris.append(informasi, aksi);

    container.appendChild(baris);

  });
  
  // Gulir otomatis ke transaksi terbaru
  if (gulirTerbaru) {
    elDaftarTransaksi.scrollTo({
      top: elDaftarTransaksi.scrollHeight,
      behavior: "smooth"
    });
  }

}


// ===================================
// EDIT TRANSAKSI
// ===================================
let indexEditTransaksi = null;

function editTransaksi(index) {
  
  const transaksi = catatanAktif.transaksi[index];
  
  if (!transaksi) return;
  
  indexEditTransaksi = index;
  
  const modal = document.getElementById("modalEditNominal");
  const input = document.getElementById("inputEditNominal");
  
  input.value = formatAngka(transaksi.nominal);
  
  input.addEventListener("input", function() {
    this.value = formatAngka(this.value);
  });
  
  modal.classList.add("aktif");
  
  input.focus();
  input.select();
  
}

// Tutup modal edit nominal
function tutupModalEditNominal() {
  
  document.getElementById("modalEditNominal")
    .classList.remove("aktif");
  
  indexEditTransaksi = null;
  
}

// Tombol tutup dan batal
document.getElementById("btnTutupEditNominal")
  .addEventListener("click", tutupModalEditNominal);

document.getElementById("btnBatalEditNominal")
  .addEventListener("click", tutupModalEditNominal);


// Simpan perubahan nominal
document.getElementById("btnSimpanEditNominal")
  .addEventListener("click", async function() {
    
    if (indexEditTransaksi === null) return;
    
    const input = document.getElementById("inputEditNominal");
    const nominal = Number(input.value.replace(/\D/g, ""));
    
    if (!Number.isFinite(nominal) || nominal <= 0) {
      
      alertCustom(
        "Tidak Valid",
        "Nominal harus lebih besar dari nol!"
      );
      
      return;
      
    }
    
    catatanAktif.transaksi[indexEditTransaksi].nominal = nominal;
    
    hitungTotal();
    
    renderTransaksi();
    
    await simpanCatatanAktif();
    
    tutupModalEditNominal();
    
  });

// ===================================
// HAPUS TRANSAKSI
// ===================================

async function hapusTransaksi(index) {
  
  const oke = await alertCustom(
    "Konfirmasi Hapus",
    "Yakin ingin hapus transaksi ini?",
    true,
    "hapus"
  );
  
  if (!oke) return;

  catatanAktif.transaksi.splice(index, 1);

  hitungTotal();

  renderTransaksi();

  await simpanCatatanAktif();

}

// ===================================
// TAMPILKAN DAFTAR CATATAN
// ===================================

async function tampilkanDaftarCatatan() {
  
  const modal = document.getElementById("modalDaftarCatatan");
  const container = document.getElementById("listDaftarCatatan");
  
  container.innerHTML = "";
  
  try {
    
    const semuaCatatan = await ambilSemuaCatatan();
    const semuaPengembalian = await ambilSemuaPengembalian();
    
    semuaCatatan.sort((a, b) => b.id - a.id);
    
    // ===================================
    // HITUNG TOTAL TRANSFER
    // ===================================
    
    const totalSeluruh = semuaCatatan.reduce((total, catatan) => {
      return total + Number(catatan.total || 0);
    }, 0);
    
    // ===================================
    // HITUNG TOTAL PENGEMBALIAN
    // ===================================
    
    const totalDikembalikan = semuaPengembalian.reduce(
      (total, item) => total + Number(item.nominal || 0),
      0
    );
    
    // ===================================
    // HITUNG SISA / KELEBIHAN
    // ===================================
    
    const sisa = totalSeluruh - totalDikembalikan;
    
    const elemenTotal = document.getElementById("totalSeluruhTransfer");
    const elemenPengembalian = document.getElementById("totalSudahDikembalikan");
    const elemenSisa = document.getElementById("sisaTransfer");
    const labelSisa = document.getElementById("labelSisaTransfer");
    
    elemenTotal.textContent = formatRupiah(totalSeluruh);
    
    elemenPengembalian.textContent = formatRupiah(totalDikembalikan);
    
    if (sisa > 0) {
      
      labelSisa.textContent = "Sisa Transfer";
      elemenSisa.textContent = formatRupiah(sisa);
      elemenSisa.style.color = "#dc2626";
      
    } else if (sisa === 0) {
      
      labelSisa.textContent = "Status";
      elemenSisa.textContent = "Lunas";
      elemenSisa.style.color = "#16a34a";
      
    } else {
      
      labelSisa.textContent = "Kelebihan Pengembalian";
      elemenSisa.textContent = formatRupiah(Math.abs(sisa));
      elemenSisa.style.color = "#1688c9";
      
    }
    
    // ===================================
    // DAFTAR CATATAN
    // ===================================
    
    if (semuaCatatan.length === 0) {
      
      container.innerHTML = `
        <div class="daftar-kosong">
          <i class="fa-solid fa-folder-open fa-2x"></i>
          <p>Belum ada catatan tersimpan.</p>
        </div>
      `;
      
    } else {
      
      semuaCatatan.forEach(catatan => {
        
        const item = document.createElement("div");
        item.className = "item-daftar-catatan";
        
        const informasi = document.createElement("div");
        informasi.className = "info-daftar-catatan";
        
        const judul = document.createElement("h4");
        judul.textContent = catatan.judul;
        
        const jumlah = document.createElement("p");
        jumlah.textContent =
          `${(catatan.transaksi || []).length} transaksi`;
        
        const total = document.createElement("strong");
        total.textContent = formatRupiah(catatan.total || 0);
        
        informasi.append(judul, jumlah, total);
        
        const btnHapus = document.createElement("button");
        btnHapus.className = "btn-hapus-catatan";
        btnHapus.innerHTML = `
          <i class="fa-solid fa-trash-can"></i>
        `;
        
        btnHapus.title = "Hapus catatan";
        
        item.addEventListener("click", () => {
          bukaCatatanPilihan(catatan.id);
        });
        
        btnHapus.addEventListener("click", e => {
          e.stopPropagation();
          hapusCatatanPilihan(catatan.id);
        });
        
        item.append(informasi, btnHapus);
        
        container.appendChild(item);
        
      });
      
    }
    
    // ===================================
    // KLIK TOTAL PENGEMBALIAN
    // ===================================
    
    elemenPengembalian.onclick = function() {
      tampilkanDetailPengembalian();
    };
    
    // ===================================
    // TOMBOL TAMBAH PENGEMBALIAN
    // ===================================
    
    document.getElementById("btnTambahPengembalian").onclick = function() {
      bukaModalPengembalian();
    };
    
    modal.classList.add("aktif");
    
  } catch (error) {
    
    console.error("Gagal memuat daftar catatan:", error);
    
    alertCustom(
      "Gagal Memuat",
      "Gagal memuat daftar catatan."
    );
    
  }
  
}

// ===================================
// MODAL PENGEMBALIAN
// ===================================

let idPengembalianDiedit = null;

const modalPengembalian = document.getElementById("modalPengembalian");

const inputNominalPengembalian = document.getElementById("inputNominalPengembalian");

const inputTanggalPengembalian = document.getElementById("inputTanggalPengembalian");

// Buka modal
function bukaModalPengembalian(data = null) {
  
  idPengembalianDiedit = data ? data.id : null;
  
  inputNominalPengembalian.value = data ?
    formatAngka(data.nominal) :
    "";
  
  if (data) {
    
    inputTanggalPengembalian.value = data.tanggal;
    
    modalPengembalian.querySelector(".modal-header h3").textContent =
      "Edit Pengembalian";
    
  } else {
    
    const sekarang = new Date();
    
    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const tanggal = String(sekarang.getDate()).padStart(2, "0");
    
    inputTanggalPengembalian.value = `${tahun}-${bulan}-${tanggal}`;
    
    modalPengembalian.querySelector(".modal-header h3").textContent =
      "Tambah Pengembalian";
    
  }
  
  modalPengembalian.classList.add("aktif");
  
  setTimeout(() => {
    inputNominalPengembalian.focus();
  }, 300);
  
  inputNominalPengembalian.addEventListener("input", function() {
    this.value = formatAngka(this.value);
  });
  
}

// Tutup modal
function tutupModalPengembalian() {
  
  modalPengembalian.classList.remove("aktif");
  
}

// ===================================
// SIMPAN PENGEMBALIAN
// ===================================
async function tambahPengembalian() {
  
  const nominal = Number(
    inputNominalPengembalian.value.replace(/\D/g, "")
  );
  
  const tanggal = inputTanggalPengembalian.value;
  
  if (!nominal || nominal <= 0) {
    
    alertCustom(
      "Nominal Tidak Valid",
      "Masukkan nominal pengembalian yang benar."
    );
    
    inputNominalPengembalian.focus();
    return;
    
  }
  
  if (!tanggal) {
    
    alertCustom(
      "Tanggal Belum Diisi",
      "Silakan pilih tanggal pengembalian."
    );
    
    inputTanggalPengembalian.focus();
    return;
    
  }
  
  try {
    
    const data = {
      tanggal: tanggal,
      nominal: nominal
    };
    
    // Jika mode edit, sertakan ID data lama
    if (idPengembalianDiedit !== null) {
      data.id = idPengembalianDiedit;
    }
    
    await simpanPengembalian(data);
    
    // Reset mode edit
    idPengembalianDiedit = null;
    
    tutupModalPengembalian();
    
    await tampilkanDaftarCatatan();
    
    alertCustom(
      "Berhasil",
      "Data pengembalian berhasil disimpan.",
      false,
      "berhasil"
    );
    
  } catch (error) {
    
    console.error("Gagal menyimpan pengembalian:", error);
    
    alertCustom(
      "Gagal Menyimpan",
      "Terjadi kesalahan saat menyimpan pengembalian."
    );
    
  }
  
}

// ===================================
// TAMPILKAN DETAIL PENGEMBALIAN
// ===================================

async function tampilkanDetailPengembalian() {
  
  const modal = document.getElementById("modalDetailPengembalian");
  const container = document.getElementById("listDetailPengembalian");
  
  container.innerHTML = "";
  
  try {
    
    const semuaPengembalian = await ambilSemuaPengembalian();
    
    // Urutkan berdasarkan tanggal terbaru
    semuaPengembalian.sort((a, b) => {
      
      return b.tanggal.localeCompare(a.tanggal) || b.id - a.id;
      
    });
    
    if (semuaPengembalian.length === 0) {
      
      container.innerHTML = `
        <div class="daftar-kosong">
          <i class="fa-solid fa-folder-open fa-2x"></i>
          <p>Belum ada pengembalian.</p>
        </div>
      `;
      
    } else {
      
      semuaPengembalian.forEach(item => {
        
        const baris = document.createElement("div");
        baris.className = "baris-item";
        
        const informasi = document.createElement("div");
        informasi.className = "info";
        
        const tanggal = document.createElement("p");
        tanggal.textContent = item.tanggal;
        
        const nominal = document.createElement("strong");
        nominal.textContent = formatRupiah(item.nominal);
        
        informasi.append(tanggal, nominal);
        
        const aksi = document.createElement("div");
        //aksi.className = "aksi-pengembalian";
        aksi.classList.add("btn-aksi-item");
        
        // Tombol edit
        const btnEdit = document.createElement("button");
        btnEdit.classList.add("btn-edit");
        btnEdit.innerHTML = `<i class="fa-solid fa-pen"></i>`;
        btnEdit.title = "Edit pengembalian";
        
        btnEdit.addEventListener("click", () => {
          editPengembalian(item);
        });
        
        // Tombol hapus
        const btnHapus = document.createElement("button");
        btnHapus.classList.add("btn-hapus");
        btnHapus.innerHTML = `<i class="fa-solid fa-trash-can"></i>`;
        btnHapus.title = "Hapus pengembalian";
        
        btnHapus.addEventListener("click", () => {
          hapusPengembalian(item.id);
        });
        
        aksi.append(btnEdit, btnHapus);
        
        baris.append(informasi, aksi);
        
        container.appendChild(baris);
        
      });
      
    }
    
    modal.classList.add("aktif");
    
  } catch (error) {
    
    console.error("Gagal memuat riwayat pengembalian:", error);
    
    alertCustom(
      "Gagal Memuat",
      "Gagal memuat riwayat pengembalian."
    );
    
  }
  
}

// ========================
// EDIT PWNGEMBALIAN
// ========================

function editPengembalian(data) {
  
  bukaModalPengembalian(data);
  
  document.getElementById("modalDetailPengembalian").classList.remove("aktif");
  
}

// ===================================
// HAPUS PENGEMBALIAN
// ===================================

async function hapusPengembalian(id) {
  
  const konfirmasi = await alertCustom(
    "Hapus Pengembalian?",
    "Data pengembalian ini akan dihapus secara permanen.",
    true,
    "hapus",
    "Ya, Hapus",
    "Batal"
  );
  
  if (!konfirmasi) return;
  
  try {
    
    await hapusPengembalianDB(id);
    
    await tampilkanDetailPengembalian();
    
    await tampilkanDaftarCatatan();
    
    // Buka kembali riwayat setelah ringkasan diperbarui
    await tampilkanDetailPengembalian();
    
  } catch (error) {
    
    console.error("Gagal menghapus pengembalian:", error);
    
    alertCustom(
      "Gagal Menghapus",
      "Terjadi kesalahan saat menghapus pengembalian."
    );
    
  }
  
}

// ===================================
// TUTUP MODAL RIWAYAT PENGEMBALIAN
// ===================================

function tutupDetailPengembalian() {
  
  document.getElementById("modalDetailPengembalian")
    .classList.remove("aktif");
  
}

document.getElementById("btnTutupDetailPengembalian")
  .addEventListener("click", tutupDetailPengembalian);

document.getElementById("btnSelesaiDetailPengembalian")
  .addEventListener("click", tutupDetailPengembalian);

// Tombol simpan
document.getElementById("btnSimpanPengembalian")
  .addEventListener("click", tambahPengembalian);

// Tombol tutup
document.getElementById("btnTutupPengembalian").addEventListener("click", tutupModalPengembalian);

document.getElementById("btnBatalPengembalian").addEventListener("click", tutupModalPengembalian);

// ===================================
// BUKA CATATAN PILIHAN
// ===================================

async function bukaCatatanPilihan(id) {
  
  try {
    
    const catatan = await ambilCatatan(id);
    
    if (!catatan) {
      alertCustom(
        "Tidak Ditemukan",
        "Catatan tidak ditemukan!"
      );
      return;
    }
    
    catatanAktif = catatan;
    
    if (!Array.isArray(catatanAktif.transaksi)) {
      catatanAktif.transaksi = [];
    }
    
    if (!Array.isArray(catatanAktif.pengembalian)) {
      catatanAktif.pengembalian = [];
    }
    
    hitungTotal();
    
    document.getElementById("judulCatatan").value =
      catatanAktif.judul;
    
    document.getElementById("inputNominal").value = "";
    
    renderTransaksi();
    
    await simpanCatatanAktif();
    
    document.getElementById("modalDaftarCatatan")
      .classList.remove("aktif");
    
  } catch (error) {
    
    console.error("Gagal membuka catatan:", error);
    
    alertCustom(
      "Gagal",
      "Gagal membuka catatan."
    );
    
  }
  
}

// ===================================
// HAPUS CATATAN PILIHAN
// ===================================

async function hapusCatatanPilihan(id) {
  
  const oke = await alertCustom(
    "Konfirmasi Penghapusan",
    "Apakah kamu yakin ingin menghapus catatan ini beserta seluruh transaksinya?",
    true,
    "hapus"
  );
  
  if (!oke) return;
  
  try {
    
    // Hapus dari IndexedDB
    await hapusCatatanDB(id);
    
    // Jika catatan yang dihapus sedang aktif
    if (catatanAktif && catatanAktif.id === id) {
      
      const semuaCatatan = await ambilSemuaCatatan();
      
      semuaCatatan.sort((a, b) => b.id - a.id);
      
      if (semuaCatatan.length > 0) {
        
        catatanAktif = semuaCatatan[0];
        
        document.getElementById("judulCatatan").value =
          catatanAktif.judul;
        
        document.getElementById("inputNominal").value = "";
        
        hitungTotal();
        
        renderTransaksi();
        
      } else {
        
        await buatCatatanBaruTanpaKonfirmasi();
        
      }
      
    }
    
    // Perbarui daftar
    await tampilkanDaftarCatatan();
    
  } catch (error) {
    
    console.error("Gagal menghapus catatan:", error);
    
    alertCustom(
      "Gagal",
      "Gagal menghapus catatan!"
    );
    
  }
  
}

// ===================================
// BUAT CATATAN BARU TANPA KONFIRMASI
// ===================================

async function buatCatatanBaruTanpaKonfirmasi() {
  
  const sekarang = new Date();
  
  const tanggal = [
    sekarang.getFullYear(),
    String(sekarang.getMonth() + 1).padStart(2, "0"),
    String(sekarang.getDate()).padStart(2, "0")
  ].join("-");
  
  catatanAktif = {
    judul: buatJudulCatatan(sekarang),
    tanggal: tanggal,
    transaksi: [],
    total: 0
  };
  
  await simpanCatatanAktif();
  
  document.getElementById("judulCatatan").value =
    catatanAktif.judul;
  
  document.getElementById("inputNominal").value = "";
  
  hitungTotal();
  
  renderTransaksi();
  
}


// ===================
// BAGIKAN CATATAN
// ===================

async function bagikanCatatan() {
  if (!catatanAktif || typeof catatanAktif.judul !== "string") return;

  if (!Array.isArray(catatanAktif.transaksi) || catatanAktif.transaksi.length === 0) {
    alertCustom(
      "Tidak Tersedia",
      "Belum ada transaksi untuk dibagikan."
    );
    return;
  }

  const judul = catatanAktif.judul.split(", ");
  if (judul.length < 3) {
    alertCustom(
      "Format Judul Salah",
      "Format judul salah mohon untuk dikoreksi kembali!"
    );
    return;
  }

  const daftarTransaksi = catatanAktif.transaksi
    .map((item, index) => {
      const jamAman = String(item.jam ?? "").replace(/\./g, ":");
      return `${index + 1}. \`${jamAman}\`   \`\`\`${formatRupiah(item.nominal)}\`\`\``;
    })
    .join("\n");

  const waktuCatatan = `${judul[1]} - ${judul[2].replace(/\./g, ":")}`;

  let pesan = `*Laporan ${judul[0]}*\n`;
  pesan += `_${waktuCatatan}_\n`;
  pesan += "```----------------------```\n";
  pesan += `${daftarTransaksi}`;

  if (catatanAktif.transaksi.length > 1) {
    pesan += "\n```-------------------- +```\n";
    pesan += `*Total Transfer* \`\`\`${formatRupiah(catatanAktif.total)}\`\`\`\n\n`;
  } else {
    pesan += "\n```----------------------```\n\n";
  }

  pesan += "_Dibuat dan dikirim via *APP CNT*_\n";
  pesan += "_https://arnadi86.github.io/app-cnt/_";

  // ===================================
  // MEMBUAT DATA FILE
  // ===================================
  const dataJSON = {
    aplikasi: "APP CNT",
    versi: 1,
    tanggalExport: new Date().toISOString(),
    data: {
      judul: catatanAktif.judul,
      tanggal: catatanAktif.tanggal,
      transaksi: catatanAktif.transaksi.map((item) => ({
        jam: item.jam,
        nominal: Number(item.nominal),
      })),
      total: Number(catatanAktif.total),
    },
  };

  const namaFile =
    "APP-CNT-" +
    catatanAktif.judul
      .replace(/[^a-zA-Z0-9 -]/g, "")
      .replace(/\s+/g, "-") +
    ".txt";

  const fileJSON = new File(
    [JSON.stringify(dataJSON, null, 2)],
    namaFile,
    { type: "text/plain" }
  );

  // ===================================
  // HELPER INTERNAL (TOAST & CLIPBOARD)
  // ===================================
  function tampilkanToast(teks, durasi = 3200) {
    const lama = document.getElementById("toast-share");
    if (lama) lama.remove();

    const el = document.createElement("div");
    el.id = "toast-share";
    el.textContent = teks;
    Object.assign(el.style, {
      position: "fixed",
      bottom: "24px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "#1f2937",
      color: "#ffffff",
      padding: "10px 16px",
      borderRadius: "10px",
      fontSize: "14px",
      zIndex: "9999",
      boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
      maxWidth: "90vw",
      textAlign: "center",
    });

    document.body.appendChild(el);
    clearTimeout(tampilkanToast._timer);
    tampilkanToast._timer = setTimeout(() => el.remove(), durasi);
  }
  
  const oke = await alertCustom(
    "Langkah Berikutnya",
    "Klik ikon whatsapp > Pilih kontak tujuan > Tap dan tahan kolom tambah keterangan > Kemudian pilih tempel pesan teks > Lalu kirim pesan.",
    true,
    "info"
  );
  
  if (!oke) return;

  async function salinKeClipboard(teks) {
    if (!teks) return false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(teks);
        return true;
      } catch {
        // Fallback ke execCommand
      }
    }

    try {
      const area = document.createElement("textarea");
      area.value = teks;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }

  // ===================================
  // BAGIKAN TEKS DAN FILE
  // ===================================
  const shareWithFile = {
    title: catatanAktif.judul,
    text: pesan,
    files: [fileJSON],
  };

  const shareTextOnly = {
    title: catatanAktif.judul,
    text: pesan,
  };

  try {
    const bisaShareFile = Boolean(
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareWithFile)
    );

    if (bisaShareFile) {
      const tersalin = await salinKeClipboard(pesan);
      await navigator.share(shareWithFile);
      tampilkanToast(
        tersalin
          ? "File dibagikan. Teks disalin—tempel (paste) jika kolom kosong."
          : "File dibagikan. Salin teks manual jika diperlukan."
      );
      return;
    }

    // Fallback: unduh file lalu bagikan teks / buka WhatsApp
    const url = URL.createObjectURL(fileJSON);
    const link = document.createElement("a");
    link.href = url;
    link.download = namaFile;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const tersalin = await salinKeClipboard(pesan);

    if (navigator.share) {
      await navigator.share(shareTextOnly);
      tampilkanToast(
        tersalin
          ? "File diunduh & teks dibagikan (juga tersalin)."
          : "File diunduh & teks dibagikan."
      );
    } else {
      window.open(
        "https://wa.me/?text=" + encodeURIComponent(pesan),
        "_blank",
        "noopener,noreferrer"
      );
      tampilkanToast(
        tersalin
          ? "File diunduh, WhatsApp dibuka & teks disalin."
          : "File diunduh & WhatsApp dibuka."
      );
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      tampilkanToast("Berbagi dibatalkan.");
      return;
    }
    console.error("bagikanCatatan error:", error);
    alertCustom("Gagal", "Gagal membagikan catatan.");
  }
}

// ===================================
// BAGIKAN APLIKASI
// ===================================
    
async function bagikanAplikasi() {
      
  const urlAplikasi = window.location.origin + window.location.pathname;
      
  const dataBagikan = {
    title: "APP CNT - Catatan Nominal Transfer",
    text: "Gunakan APP CNT untuk mencatat nominal transfer harian dengan praktis dan mudah.",
    url: urlAplikasi
  };
      
  try {
        
    if (navigator.share) {
          
      await navigator.share(dataBagikan);
          
    } else {
          
      await navigator.clipboard.writeText(urlAplikasi);
          
      await alertCustom(
        "Tautan Berhasil Disalin",
        "Tautan APP CNT berhasil disalin. Silakan bagikan kepada teman Anda.",
        false,
        "berhasil"
      );
          
    }
        
  } catch (error) {
        
    if (error.name !== "AbortError") {
          
      await alertCustom(
        "Gagal Membagikan",
        "Tautan aplikasi tidak berhasil dibagikan.",
        false,
        "peringatan"
      );
          
    }
        
  }
      
}

// ===================================
// PROSES FILE CATATAN MASUK
// ===================================

async function prosesFileMasuk() {

  const params = new URLSearchParams(window.location.search);

  const idFile = params.get("file");
  const errorFile = params.get("error");

  // Jika tidak ada file masuk
  if (!idFile && !errorFile) return;

  // Bersihkan parameter URL
  const urlBersih = new URL(window.location.href);
  urlBersih.searchParams.delete("file");
  urlBersih.searchParams.delete("error");

  window.history.replaceState(
    {},
    "",
    urlBersih.pathname + urlBersih.search + urlBersih.hash
  );

  if (errorFile) {
    await alertCustom(
      "Gagal Menerima File",
      "File catatan tidak dapat diterima. Silakan coba bagikan ulang file tersebut."
    );
    return;
  }

  const fileURL = new URL(
    "./__shared_file__?id=" + encodeURIComponent(idFile),
    window.location.href
  );

  try {

    // Ambil file dari Cache Storage
    const response = await caches.match(fileURL);

    if (!response) {
      throw new Error("File tidak ditemukan");
    }

    // Baca isi file
    const isiFile = await response.text();

    const dataJSON = JSON.parse(isiFile);

    // Validasi identitas aplikasi dan struktur data
    if (
      dataJSON.aplikasi !== "APP CNT" ||
      dataJSON.versi !== 1 ||
      !dataJSON.data ||
      !Array.isArray(dataJSON.data.transaksi)
    ) {
      throw new Error("Format file tidak valid");
    }

    const data = dataJSON.data;

    if (
      typeof data.judul !== "string" ||
      typeof data.tanggal !== "string" ||
      data.transaksi.length === 0 ||
      !data.transaksi.every(item =>
        typeof item.jam === "string" &&
        Number.isFinite(Number(item.nominal)) &&
        Number(item.nominal) > 0
      )
    ) {
      throw new Error("Isi catatan tidak valid");
    }

    // Hitung ulang total transaksi
    const transaksi = data.transaksi.map(item => ({
      jam: item.jam,
      nominal: Number(item.nominal)
    }));

    const total = transaksi.reduce(
      (jumlah, item) => jumlah + item.nominal,
      0
    );

    // Simpan sebagai catatan baru
    const catatanBaru = {
      judul: data.judul,
      tanggal: data.tanggal,
      transaksi: transaksi,
      total: total
    };

    const idCatatanBaru = await simpanCatatan(catatanBaru);
    
    // Buka catatan yang baru diterima
    await bukaCatatanPilihan(idCatatanBaru);

    // Hapus file sementara dari cache
    const cacheNames = await caches.keys();

    for (const namaCache of cacheNames) {
      const cache = await caches.open(namaCache);
      await cache.delete(fileURL);
    }

    await alertCustom(
      "Berhasil Diterima",
      "Catatan berhasil diterima dan disimpan sebagai catatan baru di APP CNT."
    );

  } catch (error) {

    console.error("Gagal memproses file:", error);

    await alertCustom(
      "Gagal Mengimpor",
      "File tidak valid atau gagal disimpan. Catatan lama Anda tetap aman."
    );

  }

}


// ===================================
// INISIALISASI APLIKASI
// ===================================

document.addEventListener("DOMContentLoaded", async function() {

  try {

    // Buka database
    await bukaDatabaseTransfer();
    
    // Periksa apakah ada file catatan yang diterima
    await prosesFileMasuk();

    // Buka catatan terakhir
    await bukaCatatanTerakhir();
    
    // ===================================
    // MENU DROPDOWN
    // ===================================
    
    const btnMenu = document.getElementById("btnMenu");
    const dropdownMenu = document.getElementById("dropdownMenu");
  
    // Buka / tutup menu
    btnMenu.addEventListener("click", function(e) {
      
      e.stopPropagation();
      
      dropdownMenu.classList.toggle("aktif");
      
    });
  
    // Tutup jika klik di luar menu
    document.addEventListener("click", function(e) {
      
      if (!e.target.closest(".menu-wrapper")) {
        dropdownMenu.classList.remove("aktif");
      }
      
    });
  
    // Tombol daftar catatan
    document.getElementById("btnDaftarCatatan").addEventListener("click", function() {
    
      dropdownMenu.classList.remove("aktif");
      
      tampilkanDaftarCatatan();
      
    });
    
    document.getElementById("btnTutupDaftar").addEventListener("click", function() {
    
      document.getElementById("modalDaftarCatatan")
        .classList.remove("aktif");
      
    });
    
    const modalTentang = document.getElementById("modalTentang");
  
    // Tombol tentang aplikasi
    btnTentang.addEventListener("click", function() {
      dropdownMenu.classList.remove("aktif");
      modalTentang.classList.add("aktif");
    });
    
    btnTutupTentang.addEventListener("click", function() {
      modalTentang.classList.remove("aktif");
    });
    
    document.getElementById("btnBagikanAplikasi").addEventListener("click", function() {
    
      dropdownMenu.classList.remove("aktif");
      
      bagikanAplikasi();
      
    });
    

    document.getElementById("btnDukunganAnda").addEventListener("click", async () => {
    
      const lanjut = await alertCustom(
        "Dukungan Anda",
        `Dukung Pengembangan APP CNT ❤️
    
        APP CNT dibuat untuk membantu Anda mencatat nominal transfer harian dengan lebih mudah, praktis, dan terorganisir.
    
        Aplikasi ini dapat digunakan secara gratis. Jika APP CNT bermanfaat dan membantu aktivitas Anda, Anda dapat memberikan dukungan secara sukarela untuk membantu pengembangan dan pemeliharaan aplikasi ini.
    
        Tidak ada kewajiban untuk berdonasi. Dukungan sekecil apa pun sangat berarti dan menjadi penyemangat untuk terus mengembangkan APP CNT agar semakin baik.
    
        Terima kasih telah menggunakan APP CNT dan menjadi bagian dari perjalanan pengembangannya 🙏`,
        true,
        "info",
        "Kirim Dukungan",
        "Nanti Saja"
      );
    
      if (!lanjut) return;
    
      window.open(
        "https://saweria.co/siapdan",
        "_blank"
      );
    
    });


    // Pasang event tombol setelah database siap
    document.getElementById("btnTambah").addEventListener("click", tambahTransaksi);
    
    document.getElementById("btnCatatanBaru").addEventListener("click", buatCatatanBaru);

    // Simpan perubahan judul catatan
    document.getElementById("judulCatatan").addEventListener("change", async function() {
        
      if (!catatanAktif) return;
        
      const judulBaru = this.value.trim();
        
      if (!judulBaru) {
      
        this.value = catatanAktif.judul;
          
        alertCustom(
          "Wajib Isi Judul",
          "Judul catatan tidak boleh kosong!"
        );
          
        return;
          
      }
    
      catatanAktif.judul = judulBaru;
      
      await simpanCatatanAktif();
      
    });
    
    
    const inputJudul = document.getElementById("judulCatatan");
    
    document.getElementById("btnEdit").addEventListener("click", function() {
      
      inputJudul.disabled = false;
      inputJudul.focus();
      inputJudul.select();
      
    });
    
    inputJudul.addEventListener("focusout", function() {
      inputJudul.disabled = true;
    });
    
    document.getElementById("btnHapus").addEventListener("click", async function() {
  
      if (!catatanAktif) return;
      
      await hapusCatatanPilihan(catatanAktif.id);
      
    });
    
    
    
    document.getElementById("btnBagikan").addEventListener("click", bagikanCatatan);

  } catch(error) {

    alertCustom(
      "Gagal",
      "Aplikasi gagal dibuka. Periksa koneksi database."
    );

  }

});

/* =================================
   INSTAL APLIKASI APP CNT
================================= */

const btnInstal = document.getElementById("btnInstal");

let promptInstal = null;

// Tangkap permintaan instalasi dari browser
window.addEventListener("beforeinstallprompt", function(e) {
  
  e.preventDefault();
  
  promptInstal = e;
  
  btnInstal.style.display = "flex";
  
});

// Deteksi perangkat iOS
function deteksiPerangkatIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

// Deteksi aplikasi sudah terinstal
function sudahTerinstal() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
}

// Klik tombol instal
btnInstal.addEventListener("click", async function() {
  
  if (sudahTerinstal()) {
    
    alertCustom(
      "APP CNT Sudah Terpasang",
      "APP CNT sudah tersedia di perangkat Anda.",
      false,
      "info"
    );
    
    return;
  }
  
  if (deteksiPerangkatIOS()) {
    
    alertCustom(
      "Instal APP CNT di iPhone",
      "1. Buka menu Bagikan di Safari.\n\n2. Pilih Tambahkan ke Layar Utama.\n\n3. Aktifkan Buka sebagai App jika tersedia.\n\n4. Tekan Tambahkan.",
      false,
      "info"
    );
    
    return;
  }
  
  if (!promptInstal) {
    
    alertCustom(
      "Instal APP CNT",
      "Silakan gunakan menu instalasi pada browser Anda.",
      false,
      "info"
    );
    
    return;
  }
  
  promptInstal.prompt();
  
  const hasil = await promptInstal.userChoice;
  
  promptInstal = null;
  
  if (hasil.outcome === "accepted") {
    btnInstal.style.display = "none";
  }
  
});

// Deteksi aplikasi berhasil diinstal
window.addEventListener("appinstalled", function() {
  
  btnInstal.style.display = "none";
  
  alertCustom(
    "Instalasi Berhasil",
    "APP CNT berhasil dipasang di perangkat Anda!",
    false,
    "berhasil"
  );
  
});

// ===================================
// SERVICE WORKER APP CNT
// ===================================

if ("serviceWorker" in navigator) {

  window.addEventListener("load", async () => {

    try {

      const registrasi = await navigator.serviceWorker.register("./sw.js");

      console.log("Service Worker APP CNT berhasil didaftarkan!");
      
      // ===================================
      // MENAMPILKAN VERSI APP CNT
      // ===================================
      
      const swAktifCNT = registrasi.active;
      const versiAktifCNT = await ambilVersi(swAktifCNT);
      
      if (versiAktifCNT) {
        document.getElementById("versiAppCNT").textContent =
          versiAktifCNT.replace("cnt-v", "");
      }

      let modalPembaruanMuncul = false;
      let sudahReload = false;

      // ===================================
      // MENGAMBIL VERSI SERVICE WORKER
      // ===================================

      function ambilVersi(sw) {

        return new Promise(resolve => {

          if (!sw) return resolve(null);

          const kanal = new MessageChannel();

          kanal.port1.onmessage = event => {
            resolve(event.data);
            kanal.port1.close();
          };

          sw.postMessage("CEK_VERSI", [kanal.port2]);

          setTimeout(() => resolve(null), 2000);

        });

      }

      // ===================================
      // MENAWARKAN PEMBARUAN
      // ===================================

      async function tawarkanPembaruan(swBaru) {

        if (modalPembaruanMuncul || !swBaru) return;

        const versiBaru = await ambilVersi(swBaru);

        if (!versiBaru) return;

        const versiDitawarkan =
          localStorage.getItem("cntVersiDitawarkan");

        const tanggalDitolak =
          localStorage.getItem("cntTanggalDitolak");

        const hariIni = new Date().toLocaleDateString("en-CA");

        // Versi berbeda berarti pembaruan baru
        const pembaruanBaru = versiDitawarkan !== versiBaru;

        // Jika versi sama dan sudah ditolak hari ini
        // jangan tampilkan kembali
        if (
          !pembaruanBaru &&
          tanggalDitolak === hariIni
        ) {
          return;
        }

        modalPembaruanMuncul = true;

        localStorage.setItem("cntVersiDitawarkan", versiBaru);

        const konfirmasi = await alertCustom(
          "Pembaruan Tersedia",
          `Versi terbaru APP CNT (${versiBaru}) sudah tersedia. Apakah Anda ingin memperbarui aplikasi sekarang?`,
          true,
          "konfirmasi",
          "Perbarui",
          "Nanti Saja"
        );

        modalPembaruanMuncul = false;

        if (konfirmasi) {

          localStorage.removeItem("cntTanggalDitolak");

          swBaru.postMessage("AKTIFKAN_UPDATE");

        } else {

          localStorage.setItem("cntTanggalDitolak", hariIni);

        }

      }

      // ===================================
      // PERIKSA PEMBARUAN YANG MENUNGGU
      // ===================================

      if (registrasi.waiting) {
        await tawarkanPembaruan(registrasi.waiting);
      }

      // Periksa pembaruan dari server
      await registrasi.update();

      // ===================================
      // PANTAU SERVICE WORKER BARU
      // ===================================

      registrasi.addEventListener("updatefound", () => {

        const swBaru = registrasi.installing;

        if (!swBaru) return;

        swBaru.addEventListener("statechange", () => {

          if (
            swBaru.state === "installed" &&
            navigator.serviceWorker.controller
          ) {

            tawarkanPembaruan(swBaru);

          }

        });

      });

      // ===================================
      // PANTAU AKTIVASI VERSI BARU
      // ===================================

      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {

          if (sudahReload) return;

          sudahReload = true;

          window.location.reload();

        }
      );

    } catch (error) {

      console.error("Service Worker APP CNT gagal:", error);

    }

  });

}


// =================================
// CUSTOM ALERT APP KALBE
// =================================

function alertCustom(
  judul,
  pesan,
  konfirmasi = false,
  jenis = "info",
  teksTombolOK = null,
  teksTombolBatal = null
) {
  
  return new Promise(resolve => {
    
    // Simpan fungsi penyelesaian
    alertSelesai = resolve;
    
    const ikon = {
      info: "fa-circle-info",
      berhasil: "fa-circle-check",
      peringatan: "fa-triangle-exclamation",
      error: "fa-circle-xmark",
      hapus: "fa-trash-can",
      konfirmasi: "fa-circle-question"
    };
    
    alertJudul.textContent = judul;
    alertPesan.textContent = pesan;
    
    alertIcon.className = `alert-icon ${jenis}`;
    alertIcon.innerHTML = `
      <i class="fa-solid ${ikon[jenis] || ikon.info}"></i>
    `;
    
    // Atur tombol
    btnAlertBatal.style.display = konfirmasi ? "block" : "none";
    
    btnAlertOK.textContent =
      teksTombolOK || (konfirmasi ? "Lanjut" : "Mengerti");
    
    btnAlertBatal.textContent =
      teksTombolBatal || "Batal";
    
    btnAlertOK.style.background =
      jenis === "hapus" ? "#dc2626" : "#1688c9";
    
    modalAlert.classList.add("aktif");
  });
}

// Tombol OK
btnAlertOK.addEventListener("click", function() {
  if (!alertSelesai) return;
  
  const selesai = alertSelesai;
  alertSelesai = null;
  
  modalAlert.classList.remove("aktif");
  selesai(true);
});

// Tombol Batal
btnAlertBatal.addEventListener("click", function() {
  if (!alertSelesai) return;
  
  const selesai = alertSelesai;
  alertSelesai = null;
  
  modalAlert.classList.remove("aktif");
  selesai(false);
});