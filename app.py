from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

def get_db_connection():
    conn = sqlite3.connect('budgeting.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    
    # Tabel 1: Data User (yang sudah kita buat)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nama TEXT NOT NULL,
            umur INTEGER,
            pendapatan INTEGER,
            tujuan TEXT
        )
    ''')
    
    # --- TAMBAHAN BARU: Tabel 2 untuk Transaksi Kalender ---
    conn.execute('''
        CREATE TABLE IF NOT EXISTS transaksi (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tanggal INTEGER,
            jenis TEXT,
            kategori TEXT,
            nominal INTEGER,
            keterangan TEXT
        )
    ''')
    # --------------------------------------------------------
    
    conn.commit()
    conn.close()

# API Route 1: Tes Server
@app.route('/', methods=['GET'])
def home():
    return jsonify({"pesan": "Server Back-End Budgeting Berhasil Menyala! 🚀"})

# API Route 2: Simpan Data Onboarding
@app.route('/api/onboarding', methods=['POST'])
def simpan_onboarding():
    data = request.json 
    conn = get_db_connection()
    conn.execute('''
        INSERT INTO users (nama, umur, pendapatan, tujuan)
        VALUES (?, ?, ?, ?)
    ''', (data.get('nama'), data.get('umur'), data.get('pendapatan'), data.get('tujuan')))
    conn.commit()
    conn.close()
    return jsonify({"status": "sukses"}), 201

# --- TAMBAHAN BARU: API Route 3 untuk Transaksi (Bisa POST dan GET) ---
@app.route('/api/transaksi', methods=['GET', 'POST'])
def kelola_transaksi():
    conn = get_db_connection()

    if request.method == 'POST':
        # Kalau Front-End MENGIRIM data transaksi baru (Saat klik Simpan di Kalender)
        data = request.json
        conn.execute('''
            INSERT INTO transaksi (tanggal, jenis, kategori, nominal, keterangan)
            VALUES (?, ?, ?, ?, ?)
        ''', (data['tanggal'], data['jenis'], data['kategori'], data['nominal'], data['keterangan']))
        conn.commit()
        conn.close()
        return jsonify({"pesan": "Transaksi berhasil disimpan ke Database!"}), 201

    elif request.method == 'GET':
        # Kalau Front-End MEMINTA data transaksi (Saat baru buka halaman Kalender)
        transaksi_db = conn.execute('SELECT * FROM transaksi').fetchall()
        conn.close()

        # Ubah data dari format SQLite menjadi format List/JSON yang bisa dibaca JavaScript
        hasil = []
        for row in transaksi_db:
            hasil.append({
                "id": row["id"],
                "tanggal": row["tanggal"],
                "jenis": row["jenis"],
                "kategori": row["kategori"],
                "nominal": row["nominal"],
                "keterangan": row["keterangan"]
            })
        return jsonify(hasil), 200
# ----------------------------------------------------------------------

if __name__ == '__main__':
    init_db()
    print("Memulai server Flask...")
    app.run(debug=True, port=5000)