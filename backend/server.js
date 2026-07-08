const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = "rahasia_amcc_2026"; // Kunci rahasia untuk JWT

// Middleware
app.use(cors()); // Mengizinkan Frontend memanggil API ini
app.use(express.json()); // Agar bisa membaca body request format JSON

// ==========================================
// SIMULASI DATABASE ASLI (Di project nyata, ini diganti query MySQL/PostgreSQL)
// ==========================================
let db_users = [
    { id: 201, username: "warga", password: "123", role: "warga" },
    { id: 101, username: "tukang", password: "123", role: "tukang" }
];

let db_jasa = [
    { id: 1, user_id: 101, nama: "Budi Santoso", keahlian: "Listrik", no_wa: "6281234567890", area: "Sleman, DI Yogyakarta", foto: "https://cdn-icons-png.flaticon.com/512/8847/8847419.png" },
    { id: 2, user_id: 102, nama: "Ahmad Wijaya", keahlian: "Ledeng", no_wa: "6289876543210", area: "Bantul, DI Yogyakarta", foto: "https://cdn-icons-png.flaticon.com/512/8847/8847419.png" }
];

// ==========================================
// 1. ENDPOINT AUTHENTICATION (Bab II.5.2)
// ==========================================

// Register Akun Baru
app.post('/api/auth/register', (req, res) => {
    const { username, password, role } = req.body;
    
    if (db_users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        return res.status(400).json({ status: "error", message: "Username sudah digunakan!" });
    }

    const newUser = { id: Date.now(), username, password, role };
    db_users.push(newUser); // Kalau pakai MySQL: INSERT INTO users ...
    
    res.status(201).json({ status: "success", message: "Akun berhasil dibuat!", data: newUser });
});

// Login Akun
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db_users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

    if (!user) {
        return res.status(401).json({ status: "error", message: "Kredensial Salah!" });
    }

    // Generate Token Sesi JWT
    const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' });

    res.json({
        status: "success",
        message: "Login berhasil",
        token: token,
        user: { id: user.id, username: user.username, role: user.role }
    });
});

// ==========================================
// 2. ENDPOINT DIRECTORY JASA (Bab II.3.2)
// ==========================================

// Ambil Statistik Jumlah Mitra Aktif (Untuk Landing Page)
app.get('/api/jasa/count', (req, res) => {
    res.json({ status: "success", total: db_jasa.length });
});

// Ambil Seluruh Daftar Tukang (Untuk Dashboard Warga)
app.get('/api/jasa', (req, res) => {
    const { kategori } = req.query;
    let data = db_jasa;
    
    if (kategori) {
        data = db_jasa.filter(j => j.keahlian.toLowerCase() === kategori.toLowerCase());
    }
    
    res.json({ status: "success", data: data });
});

// Ambil 1 Detail Tukang berdasarkan ID (Untuk Halaman Detail)
app.get('/api/jasa/:id', (req, res) => {
    const jasa = db_jasa.find(j => j.id === parseInt(req.params.id));
    if (!jasa) {
        return res.status(404).json({ status: "error", message: "Mitra tidak ditemukan" });
    }
    res.json({ status: "success", data: jasa });
});

// Tambah / Update Profil Jasa (Khusus Tukang)
app.post('/api/jasa', (req, res) => {
    const { user_id, nama, keahlian, no_wa, area, foto } = req.body;
    const index = db_jasa.findIndex(j => j.user_id === parseInt(user_id));

    if (index !== -1) {
        // Update data eksisting
        db_jasa[index] = { ...db_jasa[index], nama, keahlian, no_wa, area };
        return res.json({ status: "success", message: "Profil jasa diperbarui!", data: db_jasa[index] });
    } else {
        // Create data baru
        const newJasa = { id: Date.now(), user_id: parseInt(user_id), nama, keahlian, no_wa, area, foto: foto || "https://i.pravatar.cc/150?img=50" };
        db_jasa.push(newJasa);
        return res.status(201).json({ status: "success", message: "Profil jasa dibuat!", data: newJasa });
    }
});

// Jalankan Server
app.listen(PORT, () => {
    console.log(`🚀 Server Backend HubJasa berjalan di http://localhost:${PORT}`);
});