const formatRp = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

fetch('http://127.0.0.1:5000/api/transaksi')
    .then(response => response.json())
    .then(data => {
        const listContainer = document.getElementById('listRiwayat');
        listContainer.innerHTML = ''; // Bersihkan tulisan "Memuat data..."

        if (data.length === 0) {
            listContainer.innerHTML = "<p style='text-align:center; color:#7f8c8d;'>Belum ada transaksi bulan ini.</p>";
            return;
        }

        // Kita balik urutannya (reverse) supaya transaksi terbaru ada di paling atas
        data.reverse().forEach(trx => {
            const isPengeluaran = trx.jenis === 'pengeluaran';
            const warnaUang = isPengeluaran ? '#e74c3c' : '#2ecc71'; // Merah atau Hijau
            const tanda = isPengeluaran ? '-' : '+';
            const infoKategori = isPengeluaran ? `(Kategori: ${trx.kategori})` : '';

            // Buat elemen HTML untuk setiap baris transaksi
            const item = document.createElement('div');
            item.className = 'detail-item'; 
            item.style.alignItems = 'center';
            
            item.innerHTML = `
                <div style="flex: 1; text-align: left;">
                    <strong style="color: #2c3e50; font-size: 14px;">Tanggal ${trx.tanggal}</strong><br>
                    <span style="color: #7f8c8d; font-size: 13px;">${trx.keterangan} <br> <small>${infoKategori}</small></span>
                </div>
                <div style="font-weight: bold; font-size: 16px; color: ${warnaUang};">
                    ${tanda} ${formatRp(trx.nominal)}
                </div>
            `;
            
            listContainer.appendChild(item);
        });
    })
    .catch(error => {
        console.error("Gagal load riwayat:", error);
        document.getElementById('listRiwayat').innerHTML = "<p style='color:red;'>Gagal terhubung ke server.</p>";
    });