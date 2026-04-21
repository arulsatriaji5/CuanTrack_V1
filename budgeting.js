// 1. Ambil elemen input pendapatan
const inputPemasukan = document.getElementById('pemasukanBulanIni');

// 2. Cek apakah sebelumnya user sudah isi pendapatan di halaman Onboarding
const pendapatanAwal = localStorage.getItem('userPendapatan');

if (pendapatanAwal && pendapatanAwal > 0) {
    // Jika ada, otomatis isikan ke dalam form dan tambahkan titik biar rapi
    inputPemasukan.value = new Intl.NumberFormat('id-ID').format(pendapatanAwal);
}

// 3. Tangani saat tombol disubmit
const formBudgeting = document.getElementById('budgetingForm');

formBudgeting.addEventListener('submit', function(event) {
    event.preventDefault(); // Mencegah reload halaman saat tombol diklik

    // Ambil semua data dari form
    const profesi = document.getElementById('profesi').value;
    
    // Ambil nilai pemasukan dan hilangkan titiknya sebelum disimpan
    let pemasukan = document.getElementById('pemasukanBulanIni').value;
    pemasukan = pemasukan.replace(/\./g, '');
    
    // Ambil nilai pengeluaran dan hilangkan titiknya sebelum disimpan
    let pengeluaran = document.getElementById('pengeluaranBulanIni').value;
    pengeluaran = pengeluaran.replace(/\./g, '');
    
    // Ambil nama barang impian
    const wishlist = document.getElementById('wishlist').value;
    
    // --- INI BAGIAN KRUSIAL YANG BARU DITAMBAHKAN ---
    // Ambil target harga barang dan hilangkan titiknya
    let hargaWishlist = document.getElementById('hargaWishlist').value;
    hargaWishlist = hargaWishlist.replace(/\./g, ''); 
    // ------------------------------------------------
    
    const mauNabung = document.getElementById('mauNabung').value;
    const danaDarurat = document.getElementById('danaDarurat').value;

    // Simpan ke localStorage agar bisa dipakai di kalender dan beranda
    localStorage.setItem('userProfesi', profesi);
    
    if (pemasukan) {
        localStorage.setItem('userPendapatan', pemasukan);
    }
    
    localStorage.setItem('estimasiPengeluaran', pengeluaran);
    
    // Simpan data wishlist ke memori agar progress bar muncul
    localStorage.setItem('userWishlist', wishlist);
    localStorage.setItem('hargaWishlist', hargaWishlist); 

    localStorage.setItem('statusNabung', mauNabung);
    localStorage.setItem('statusDarurat', danaDarurat);

    // Bawa user ke halaman Kalender
    alert('Sip! Rencana bulan ini sudah disimpan. Lanjut ke kalender harian ya!');
    window.location.href = "kalender.html";
});