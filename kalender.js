// 1. Ambil data dasar dari localStorage
let pendapatanAwal = parseInt(localStorage.getItem('userPendapatan')) || 0;
let pengeluaranPokokAwal = parseInt(localStorage.getItem('estimasiPengeluaran')) || 0;

// Ambil riwayat transaksi dari localStorage. Jika belum ada, buat Array kosong []
let riwayatTransaksi = JSON.parse(localStorage.getItem('riwayatTransaksi')) || [];

// Fungsi pembantu untuk format Rupiah
const formatRp = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

// 2. Fungsi Utama untuk Menghitung Uang
function hitungKeuangan() {
    let totalPengeluaran = 0;
    let totalPemasukanTambahan = 0;
    let pengeluaranPokokTerlacak = 0; // Khusus untuk melacak kebutuhan pokok

    // Looping (perulangan) untuk menghitung semua transaksi yang ada di riwayat
    riwayatTransaksi.forEach(trx => {
        if (trx.jenis === 'pengeluaran') {
            totalPengeluaran += trx.nominal;
            // Jika user memilih kategori "Kebutuhan Pokok"
            if (trx.kategori === 'pokok') {
                pengeluaranPokokTerlacak += trx.nominal;
            }
        } else if (trx.jenis === 'pemasukan') {
            totalPemasukanTambahan += trx.nominal;
        }
    });

    let totalPendapatanSekarang = pendapatanAwal + totalPemasukanTambahan;
    let sisaUang = totalPendapatanSekarang - totalPengeluaran;

    return { totalPengeluaran, totalPendapatanSekarang, sisaUang, pengeluaranPokokTerlacak };
}

// 3. Fungsi untuk Memperbarui Tampilan Layar (UI)
function updateUI() {
    const data = hitungKeuangan();

    // Tampilkan angka ke layar
    document.getElementById('displayPendapatan').innerText = data.totalPendapatanSekarang > 0 ? formatRp(data.totalPendapatanSekarang) : '?';
    document.getElementById('displayPengeluaran').innerText = formatRp(data.totalPengeluaran);
    document.getElementById('displaySisa').innerText = data.totalPendapatanSekarang > 0 ? formatRp(data.sisaUang) : '?';

    const elPesan = document.getElementById('pesanSistem');

    // Cek apakah user mengosongkan pengeluaran pokok di awal
    if (pengeluaranPokokAwal === 0) {
        elPesan.innerText = `💡 Mode Pelacakan Aktif: Sejauh ini pengeluaran pokokmu adalah ${formatRp(data.pengeluaranPokokTerlacak)}. Terus catat ya sampai akhir bulan!`;
        elPesan.style.color = '#e67e22'; // Warna orange
    } else {
        // Kalau user sudah menentukan target pengeluaran di awal
        if (data.totalPengeluaran > pengeluaranPokokAwal) {
            elPesan.innerText = `⚠️ Awas! Total pengeluaranmu (${formatRp(data.totalPengeluaran)}) sudah melebihi batas estimasi awalmu.`;
            elPesan.style.color = '#e74c3c'; // Warna merah
        } else {
            elPesan.innerText = `✅ Keuangan aman. Pengeluaranmu masih sesuai rencana.`;
            elPesan.style.color = '#2ecc71'; // Warna hijau
        }
    }
}

// 4. Logika Render Kalender Sederhana
const kalenderGrid = document.getElementById('calendarDays');
const bulanTahun = document.getElementById('bulanTahun');
const tanggalSekarang = new Date();
const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

bulanTahun.innerText = `${namaBulan[tanggalSekarang.getMonth()]} ${tanggalSekarang.getFullYear()}`;

// Bikin kotak tanggal 1 sampai 30
for (let i = 1; i <= 30; i++) {
    const hari = document.createElement('div');
    hari.className = 'calendar-day';
    hari.innerText = i;
    hari.addEventListener('click', () => bukaModal(i));
    kalenderGrid.appendChild(hari);
}

// 5. Logika Buka/Tutup Modal (Pop-up)
const modal = document.getElementById('modalTransaksi');
const btnClose = document.getElementById('closeModal');
const judulTanggal = document.getElementById('tanggalTerpilih');
let tanggalAktif = 0;

function bukaModal(tanggal) {
    tanggalAktif = tanggal;
    judulTanggal.innerText = `Catat untuk Tanggal ${tanggal}`;
    modal.style.display = "block";
}

btnClose.onclick = () => modal.style.display = "none";
window.onclick = (event) => {
    if (event.target == modal) modal.style.display = "none";
}

// ... KODE DI ATASNYA BIARKAN SAJA (Fungsi hitungKeuangan, updateUI, dan Kalender) ...

// KITA UBAH BAGIAN PENYIMPANAN DATA (Ganti kode mulai dari bagian ini ke bawah):

// 6. Menyimpan Data Transaksi Baru ke DATABASE PYTHON
document.getElementById('formTransaksi').addEventListener('submit', function(e) {
    e.preventDefault();

    let nominalInput = document.getElementById('nominalTransaksi').value;
    let nominal = parseInt(nominalInput.replace(/\./g, '')); 
    const jenis = document.getElementById('jenisTransaksi').value;
    const keterangan = document.getElementById('keteranganTransaksi').value;
    const kategori = document.getElementById('kategoriTransaksi') ? document.getElementById('kategoriTransaksi').value : 'lainnya';

    const transaksiBaru = {
        tanggal: tanggalAktif,
        jenis: jenis,
        kategori: jenis === 'pengeluaran' ? kategori : '-',
        nominal: nominal,
        keterangan: keterangan
    };

    // KIRIM KE BACK-END PYTHON
    fetch('http://127.0.0.1:5000/api/transaksi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaksiBaru)
    })
    .then(response => response.json())
    .then(data => {
        alert('Mantap! Transaksi berhasil dikunci di Database!');
        modal.style.display = "none";
        this.reset(); 

        // Panggil ulang data dari server untuk memperbarui layar
        muatDataDariServer();
    })
    .catch(error => console.error('Error:', error));
});

// 7. FUNGSI BARU: Menarik Data dari Database Python saat Halaman Dibuka
function muatDataDariServer() {
    fetch('http://127.0.0.1:5000/api/transaksi')
    .then(response => response.json())
    .then(data => {
        // Timpa riwayat lama dengan data asli dari database
        riwayatTransaksi = data;
        
        // Perbarui angka di layar
        updateUI();
    })
    .catch(error => console.error('Gagal menarik data:', error));
}

// Jalankan fungsi penarik data pertama kali
muatDataDariServer();