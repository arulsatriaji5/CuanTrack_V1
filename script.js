const formOnboarding = document.getElementById('onboardingForm');

formOnboarding.addEventListener('submit', function(event) {
    event.preventDefault();

    // 1. Ambil nilai dari inputan
    const nama = document.getElementById('nama').value;
    const umur = document.getElementById('umur').value;
    let pendapatan = document.getElementById('pendapatan').value;
    const tujuan = document.getElementById('tujuan').value;

    // Bersihkan titik pada angka pendapatan sebelum dikirim
    pendapatan = pendapatan.replace(/\./g, '');
    // Kalau kosong, jadikan angka 0 agar database tidak error
    if (!pendapatan) pendapatan = 0; 

    // 2. Bungkus datanya ke dalam format JSON (Standar pertukaran data Web)
    const dataKirim = {
        nama: nama,
        umur: umur,
        pendapatan: parseInt(pendapatan),
        tujuan: tujuan
    };

    // 3. Kirim paketnya ke Server Python menggunakan Fetch API
    fetch('http://127.0.0.1:5000/api/onboarding', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataKirim)
    })
    .then(response => response.json()) // Tunggu balasan dari Python
    .then(data => {
        console.log("Balasan dari Server:", data); // Muncul di Inspect Element -> Console
        
        // Tetap simpan di localStorage untuk kepraktisan front-end saat ini
        localStorage.setItem('userNama', nama);
        localStorage.setItem('userPendapatan', pendapatan);
        localStorage.setItem('userTujuan', tujuan);

        // Pindah ke beranda setelah sukses
        window.location.href = "beranda.html";
    })
    .catch(error => {
        console.error('Error:', error);
        alert("Gagal terhubung ke server Back-End! Pastikan terminal Python sudah jalan.");
    });
});