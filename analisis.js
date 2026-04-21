// Fungsi format Rupiah
const formatRp = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

// Ambil data transaksi dari API Python
fetch('http://127.0.0.1:5000/api/transaksi')
    .then(response => response.json())
    .then(riwayatTransaksi => {
        
        let totalPokok = 0;
        let totalKeinginan = 0;
        let totalLainnya = 0;

        // Looping data dari database
        riwayatTransaksi.forEach(trx => {
            if (trx.jenis === 'pengeluaran') {
                if (trx.kategori === 'pokok') {
                    totalPokok += trx.nominal;
                } else if (trx.kategori === 'keinginan') {
                    totalKeinginan += trx.nominal;
                } else {
                    totalLainnya += trx.nominal;
                }
            }
        });

        // Konfigurasi Chart.js
        const ctx = document.getElementById('grafikPengeluaran').getContext('2d');

        if (totalPokok === 0 && totalKeinginan === 0 && totalLainnya === 0) {
            document.getElementById('detailKategori').innerHTML = "<p style='text-align:center; color:#7f8c8d;'>Belum ada data pengeluaran untuk dianalisis bulan ini.</p>";
        } else {
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Kebutuhan Pokok', 'Keinginan/Hiburan', 'Lain-lain'],
                    datasets: [{
                        data: [totalPokok, totalKeinginan, totalLainnya],
                        backgroundColor: ['#00adb5', '#f39c12', '#95a5a6'],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { position: 'bottom' } }
                }
            });

            // Tampilkan detail angka di bawah grafik
            const detailHTML = `
                <div class="detail-item">
                    <span style="color: #00adb5; font-weight: bold;">Kebutuhan Pokok</span>
                    <span>${formatRp(totalPokok)}</span>
                </div>
                <div class="detail-item">
                    <span style="color: #f39c12; font-weight: bold;">Keinginan/Hiburan</span>
                    <span>${formatRp(totalKeinginan)}</span>
                </div>
                <div class="detail-item">
                    <span style="color: #95a5a6; font-weight: bold;">Lain-lain</span>
                    <span>${formatRp(totalLainnya)}</span>
                </div>
            `;
            document.getElementById('detailKategori').innerHTML = detailHTML;
        }
    })
    .catch(error => console.error("Gagal memuat data grafik:", error));