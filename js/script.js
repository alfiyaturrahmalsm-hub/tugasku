/* =========================================================
   To-Do List Tugas Kuliah — script.js (Vanilla JavaScript)
   ========================================================= */

const KUNCI_DATA = "todo_kuliah_data";
const KUNCI_TEMA = "todo_kuliah_tema";
const DURASI_KELUAR = 320;

const ICON = {
  buku: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  jam: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  edit: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  hapus: '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>'
};

/* ---------- Elemen DOM ---------- */
const root = document.documentElement;
const btnTema = document.querySelector("#btn-tema");
const labelTema = document.querySelector("#label-tema");

const form = document.querySelector("#todo-form");
const kartuForm = document.querySelector(".kartu-form");
const judulForm = document.querySelector("#judul-form");
const inputTugas = document.querySelector("#input-tugas");
const inputMatkul = document.querySelector("#input-matkul");
const inputDeadline = document.querySelector("#input-deadline");
const formError = document.querySelector("#form-error");
const btnSubmit = document.querySelector("#btn-submit");
const btnBatal = document.querySelector("#btn-batal");

const daftarEl = document.querySelector("#todo-list");
const filterGroup = document.querySelector("#filter-group");
const btnClear = document.querySelector("#btn-clear");

const jumlahSisaEl = document.querySelector("#jumlah-sisa");
const jumlahSelesaiEl = document.querySelector("#jumlah-selesai");
const progressEl = document.querySelector("#progress");
const progressIsi = document.querySelector("#progress-isi");

/* ---------- Helper tanggal ---------- */
function pad(angka) {
  return String(angka).padStart(2, "0");
}

function keInputLokal(tanggal) {
  return (
    tanggal.getFullYear() + "-" + pad(tanggal.getMonth() + 1) + "-" + pad(tanggal.getDate()) +
    "T" + pad(tanggal.getHours()) + ":" + pad(tanggal.getMinutes())
  );
}

function tanggalDariSekarang(hari, jam, menit) {
  const t = new Date();
  t.setDate(t.getDate() + hari);
  t.setHours(jam, menit, 0, 0);
  return keInputLokal(t);
}

const formatTanggal = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit"
});

function infoDeadline(deadline, selesai) {
  const target = new Date(deadline);
  if (isNaN(target)) return null;

  const teksTanggal = formatTanggal.format(target).replace(".", ":");
  if (selesai) return { teks: teksTanggal, status: "" };

  const selisihJam = (target - new Date()) / 36e5;
  if (selisihJam < 0) return { teks: teksTanggal + " · Terlambat", status: "lewat" };
  if (selisihJam < 24) return { teks: teksTanggal + " · Kurang dari 24 jam", status: "mendesak" };

  const sisaHari = Math.ceil(selisihJam / 24);
  return { teks: teksTanggal + " · " + sisaHari + " hari lagi", status: "" };
}

/* ---------- Data & localStorage ---------- */
function buatDataContoh() {
  return [
    {
      id: Date.now(),
      judul: "Laporan praktikum normalisasi tabel (1NF–3NF)",
      matkul: "Basis Data",
      prioritas: "Tinggi",
      deadline: tanggalDariSekarang(2, 23, 59),
      selesai: false
    },
    {
      id: Date.now() + 1,
      judul: "Membuat layout portofolio dengan Flexbox",
      matkul: "Pemrograman Web",
      prioritas: "Sedang",
      deadline: tanggalDariSekarang(5, 10, 0),
      selesai: true
    }
  ];
}

function muatData() {
  const tersimpan = localStorage.getItem(KUNCI_DATA);
  if (tersimpan === null) {
    const contoh = buatDataContoh();
    localStorage.setItem(KUNCI_DATA, JSON.stringify(contoh));
    return contoh;
  }
  try {
    const data = JSON.parse(tersimpan);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function simpanData() {
  localStorage.setItem(KUNCI_DATA, JSON.stringify(daftarTugas));
}

let daftarTugas = muatData();
let filterAktif = "semua";
let idSedangEdit = null;

/* ---------- Tema Light / Dark ---------- */
function perbaruiTombolTema() {
  const gelap = root.classList.contains("tema-gelap");
  labelTema.textContent = gelap ? "Mode Terang" : "Mode Gelap";
  btnTema.setAttribute("aria-pressed", String(gelap));
}

btnTema.addEventListener("click", function () {
  const gelap = root.classList.toggle("tema-gelap");
  localStorage.setItem(KUNCI_TEMA, gelap ? "gelap" : "terang");
  perbaruiTombolTema();
});

/* ---------- Counter ---------- */
function setAngka(el, nilai) {
  if (el.textContent !== String(nilai)) {
    el.textContent = nilai;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }
}

function perbaruiCounter() {
  const total = daftarTugas.length;
  const selesai = daftarTugas.filter(function (t) { return t.selesai; }).length;
  const persen = total === 0 ? 0 : Math.round((selesai / total) * 100);

  setAngka(jumlahSisaEl, total - selesai);
  setAngka(jumlahSelesaiEl, selesai);
  progressIsi.style.width = persen + "%";
  progressEl.setAttribute("aria-valuenow", String(persen));
  btnClear.disabled = selesai === 0;
}

/* ---------- Render kartu tugas ---------- */
function buatBadge(kelas, ikonHtml, teks) {
  const badge = document.createElement("span");
  badge.className = "badge " + kelas;
  if (ikonHtml) badge.innerHTML = ikonHtml;
  const isi = document.createElement("span");
  isi.textContent = teks;
  badge.appendChild(isi);
  return badge;
}

function buatBadgeDeadline(tugas) {
  if (!tugas.deadline) return null;
  const info = infoDeadline(tugas.deadline, tugas.selesai);
  if (!info) return null;
  const badge = buatBadge("badge-deadline " + info.status, ICON.jam, info.teks);
  badge.dataset.peran = "deadline";
  return badge;
}

function buatTombolAksi(kelas, ikonHtml, label, labelAria) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-ikon " + kelas;
  btn.innerHTML = ikonHtml;
  const teks = document.createElement("span");
  teks.className = "label-aksi";
  teks.textContent = label;
  btn.appendChild(teks);
  btn.setAttribute("aria-label", labelAria);
  return btn;
}

function buatKartu(tugas) {
  const prioKey = tugas.prioritas.toLowerCase();

  const li = document.createElement("li");
  li.className = "todo-item prio-" + prioKey + (tugas.selesai ? " selesai" : "");
  li.dataset.id = tugas.id;

  const cek = document.createElement("input");
  cek.type = "checkbox";
  cek.className = "cek";
  cek.checked = tugas.selesai;
  cek.setAttribute("aria-label", "Tandai selesai: " + tugas.judul);
  cek.addEventListener("change", function () {
    toggleSelesai(tugas.id, li);
  });

  const body = document.createElement("div");
  body.className = "todo-body";
  body.addEventListener("click", function () {
    toggleSelesai(tugas.id, li);
  });

  const judul = document.createElement("span");
  judul.className = "todo-judul";
  judul.textContent = tugas.judul;

  const badgeRow = document.createElement("div");
  badgeRow.className = "badge-row";
  if (tugas.matkul) {
    badgeRow.appendChild(buatBadge("badge-matkul", ICON.buku, tugas.matkul));
  }
  badgeRow.appendChild(buatBadge("badge-" + prioKey, "", "Prioritas " + tugas.prioritas));
  const badgeDeadline = buatBadgeDeadline(tugas);
  if (badgeDeadline) badgeRow.appendChild(badgeDeadline);

  body.appendChild(judul);
  body.appendChild(badgeRow);

  const aksi = document.createElement("div");
  aksi.className = "todo-aksi";

  const btnEdit = buatTombolAksi("btn-edit", ICON.edit, "Edit", "Edit tugas: " + tugas.judul);
  btnEdit.addEventListener("click", function () {
    mulaiEdit(tugas.id);
  });

  const btnHapus = buatTombolAksi("btn-hapus", ICON.hapus, "Hapus", "Hapus tugas: " + tugas.judul);
  btnHapus.addEventListener("click", function () {
    hapusTugas(tugas.id, li);
  });

  aksi.appendChild(btnEdit);
  aksi.appendChild(btnHapus);

  li.appendChild(cek);
  li.appendChild(body);
  li.appendChild(aksi);
  return li;
}

function tugasTampil() {
  return daftarTugas.filter(function (t) {
    if (filterAktif === "aktif") return !t.selesai;
    if (filterAktif === "selesai") return t.selesai;
    return true;
  });
}

function buatEmptyState() {
  const li = document.createElement("li");
  li.className = "empty-state";
  const judul = document.createElement("strong");
  const teks = document.createElement("p");

  if (daftarTugas.length === 0) {
    judul.textContent = "Belum ada tugas";
    teks.textContent = "Tambahkan tugas kuliah pertamamu lewat form di atas.";
  } else if (filterAktif === "aktif") {
    judul.textContent = "Semua tugas sudah selesai";
    teks.textContent = "Kerja bagus! Waktunya istirahat sebentar.";
  } else {
    judul.textContent = "Belum ada tugas yang selesai";
    teks.textContent = "Centang tugas yang sudah kamu kerjakan.";
  }

  li.appendChild(judul);
  li.appendChild(teks);
  return li;
}

function render(opsi) {
  opsi = opsi || {};
  perbaruiCounter();

  daftarEl.textContent = "";
  const tampil = tugasTampil();

  if (tampil.length === 0) {
    daftarEl.appendChild(buatEmptyState());
    return;
  }

  tampil.forEach(function (tugas, index) {
    const li = buatKartu(tugas);
    if (opsi.animasiSemua) {
      li.classList.add("masuk");
      li.style.animationDelay = index * 70 + "ms";
    } else if (opsi.idBaru === tugas.id) {
      li.classList.add("masuk");
    } else if (opsi.idDiperbarui === tugas.id) {
      li.classList.add("diperbarui");
    }
    daftarEl.appendChild(li);
  });
}

/* ---------- Aksi tugas ---------- */
function cariTugas(id) {
  return daftarTugas.find(function (t) { return t.id === id; });
}

function toggleSelesai(id, li) {
  const tugas = cariTugas(id);
  if (!tugas) return;

  tugas.selesai = !tugas.selesai;
  simpanData();

  li.classList.toggle("selesai", tugas.selesai);
  li.querySelector(".cek").checked = tugas.selesai;

  const lama = li.querySelector('[data-peran="deadline"]');
  const baru = buatBadgeDeadline(tugas);
  if (lama && baru) lama.replaceWith(baru);

  perbaruiCounter();

  if (filterAktif !== "semua") {
    setTimeout(function () {
      li.classList.add("keluar");
      setTimeout(render, DURASI_KELUAR);
    }, 450);
  }
}

function hapusTugas(id, li) {
  li.classList.add("keluar");
  setTimeout(function () {
    daftarTugas = daftarTugas.filter(function (t) { return t.id !== id; });
    simpanData();
    if (idSedangEdit === id) resetForm();
    render();
  }, DURASI_KELUAR);
}

btnClear.addEventListener("click", function () {
  const itemSelesai = daftarEl.querySelectorAll(".todo-item.selesai");
  itemSelesai.forEach(function (li) { li.classList.add("keluar"); });

  setTimeout(function () {
    const idEdit = idSedangEdit;
    daftarTugas = daftarTugas.filter(function (t) { return !t.selesai; });
    simpanData();
    if (idEdit !== null && !cariTugas(idEdit)) resetForm();
    render();
  }, itemSelesai.length ? DURASI_KELUAR : 0);
});

/* ---------- Filter ---------- */
filterGroup.addEventListener("click", function (event) {
  const btn = event.target.closest(".filter-btn");
  if (!btn || btn.dataset.filter === filterAktif) return;

  filterAktif = btn.dataset.filter;
  filterGroup.querySelectorAll(".filter-btn").forEach(function (b) {
    const aktif = b === btn;
    b.classList.toggle("aktif", aktif);
    b.setAttribute("aria-pressed", String(aktif));
  });
  render({ animasiSemua: true });
});

/* ---------- Form tambah / edit ---------- */
function tampilkanError(pesan) {
  formError.textContent = pesan;
  formError.classList.add("tampil");
  inputTugas.classList.remove("tidak-valid");
  void inputTugas.offsetWidth;
  inputTugas.classList.add("tidak-valid");
  inputTugas.setAttribute("aria-invalid", "true");
  inputTugas.focus();
}

function hapusError() {
  formError.classList.remove("tampil");
  formError.textContent = "";
  inputTugas.classList.remove("tidak-valid");
  inputTugas.removeAttribute("aria-invalid");
}

function prioritasTerpilih() {
  const radio = form.querySelector('input[name="prioritas"]:checked');
  return radio ? radio.value : "Sedang";
}

function setPrioritas(nilai) {
  const radio = form.querySelector('input[name="prioritas"][value="' + nilai + '"]');
  if (radio) radio.checked = true;
}

function resetForm() {
  form.reset();
  setPrioritas("Sedang");
  hapusError();
  idSedangEdit = null;
  kartuForm.classList.remove("mode-edit");
  judulForm.textContent = "Tambah Tugas Baru";
  btnSubmit.textContent = "Tambah Tugas";
  btnBatal.hidden = true;
}

function mulaiEdit(id) {
  const tugas = cariTugas(id);
  if (!tugas) return;

  idSedangEdit = id;
  hapusError();
  inputTugas.value = tugas.judul;
  inputMatkul.value = tugas.matkul || "";
  inputDeadline.value = tugas.deadline || "";
  setPrioritas(tugas.prioritas);

  kartuForm.classList.add("mode-edit");
  judulForm.textContent = "Edit Tugas";
  btnSubmit.textContent = "Simpan Perubahan";
  btnBatal.hidden = false;

  kartuForm.scrollIntoView({ behavior: "smooth", block: "center" });
  inputTugas.focus({ preventScroll: true });
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const judul = inputTugas.value.trim();
  const matkul = inputMatkul.value.trim();

  if (judul === "") {
    tampilkanError("Nama tugas tidak boleh kosong, isi dulu ya.");
    return;
  }

  if (idSedangEdit !== null) {
    const tugas = cariTugas(idSedangEdit);
    const idDiperbarui = idSedangEdit;
    if (tugas) {
      tugas.judul = judul;
      tugas.matkul = matkul;
      tugas.prioritas = prioritasTerpilih();
      tugas.deadline = inputDeadline.value || "";
      simpanData();
    }
    resetForm();
    render({ idDiperbarui: idDiperbarui });
    return;
  }

  const tugasBaru = {
    id: Date.now(),
    judul: judul,
    matkul: matkul,
    prioritas: prioritasTerpilih(),
    deadline: inputDeadline.value || "",
    selesai: false
  };

  daftarTugas.unshift(tugasBaru);
  simpanData();

  if (filterAktif === "selesai") {
    filterGroup.querySelector('[data-filter="semua"]').click();
  }

  resetForm();
  render({ idBaru: tugasBaru.id });
  inputTugas.focus();
});

inputTugas.addEventListener("input", function () {
  if (formError.textContent !== "") hapusError();
});

btnBatal.addEventListener("click", resetForm);

/* ---------- Mulai ---------- */
perbaruiTombolTema();
render({ animasiSemua: true });
