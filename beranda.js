// 1. Ambil data statis dari localStorage
const nama = localStorage.getItem('userNama');
let pendapatanAwal = parseInt(localStorage.getItem('userPendapatan')) || 0;
const namaWishlist = localStorage.getItem('userWishlist');
const hargaWishlist = parseInt(localStorage.getItem('hargaWishlist')) || 0;

// 2. Tampilkan sapaan nama
if (nama) {
    document.getElementById('namaUser').innerText = nama;
}

const formatRupiah = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

// 3. FUNGSI UTAMA: Tarik Data Transaksi dari Python & Update Layar
function muatDataBeranda() {
    fetch('http://127.0.0.1:5000/api/transaksi')
    .then(response => response.json())
    .then(riwayatTransaksi => {
        
        // A. Hitung Pengeluaran & Pemasukan dari Database
        let totalPengeluaran = 0;
        let totalPemasukanTambahan = 0;

        riwayatTransaksi.forEach(trx => {
            if (trx.jenis === 'pengeluaran') {
                totalPengeluaran += trx.nominal;
            } else if (trx.jenis === 'pemasukan') {
                totalPemasukanTambahan += trx.nominal;
            }
        });

        // B. Update Tulisan Sisa Uang
        let totalPendapatanSekarang = pendapatanAwal + totalPemasukanTambahan;
        let sisaUang = totalPendapatanSekarang - totalPengeluaran;

        const statusEl = document.getElementById('statusPendapatan');
        if (totalPendapatanSekarang > 0) {
            statusEl.innerText = `Sisa Uangmu Saat Ini: ${formatRupiah(sisaUang)}`;
            statusEl.style.color = '#00adb5'; 
        } else {
            statusEl.innerText = "Mode Pelacakan Aktif: Catat pengeluaranmu bulan ini untuk menemukan target pendapatan idealmu!";
            statusEl.style.color = '#e67e22'; 
        }

        // C. Update Progress Bar Wishlist
        if (namaWishlist && hargaWishlist > 0) {
            document.getElementById('wishlistWidget').style.display = 'block';
            document.getElementById('namaWishlist').innerText = namaWishlist;
            document.getElementById('targetUang').innerText = formatRupiah(hargaWishlist);
            
            let uangTerkumpul = sisaUang > 0 ? sisaUang : 0;
            if (uangTerkumpul > hargaWishlist) uangTerkumpul = hargaWishlist; 
            
            document.getElementById('uangTerkumpul').innerText = formatRupiah(uangTerkumpul);
            
            let persentase = (uangTerkumpul / hargaWishlist) * 100;
            document.getElementById('persenTerkumpul').innerText = Math.round(persentase) + '%';
            
            setTimeout(() => {
                document.getElementById('wishlistProgress').style.width = persentase + '%';
            }, 300);

            const pesanEl = document.getElementById('pesanWishlist');
            if (persentase >= 100) {
                pesanEl.innerText = "🎉 Yeay! Sisa uangmu bulan ini sudah cukup untuk membeli barang ini!";
                pesanEl.style.color = "#2ecc71";
                document.getElementById('wishlistProgress').style.backgroundColor = "#2ecc71"; 
            } else {
                pesanEl.innerText = `Tahan pengeluaranmu! Kurang ${formatRupiah(hargaWishlist - sisaUang)} lagi.`;
                pesanEl.style.color = "#7f8c8d";
                document.getElementById('wishlistProgress').style.backgroundColor = "#00adb5"; 
            }
        }
    })
    .catch(error => {
        console.error('Gagal menarik data untuk Beranda:', error);
        document.getElementById('statusPendapatan').innerText = "Gagal memuat data dari server. Pastikan server menyala.";
        document.getElementById('statusPendapatan').style.color = 'red';
    });
}

// 4. Jalankan fungsi penarik data pertama kali
muatDataBeranda();