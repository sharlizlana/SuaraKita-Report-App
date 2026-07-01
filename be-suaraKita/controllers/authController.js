import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import connection from "../database.js"

export async function login(req, res) {
    // 1. cek email & password wajib diisi
    if (!req.body.email || !req.body.password) {
        return res.status(400).json({
            message: "Email & password wajib diisi"
        })
    }

    // 2. cari user berdasarkan email
    const [user] = await connection.query(
        "SELECT * FROM users WHERE email = ?", [req.body.email]
    )

    if (!user.length) {
        return res.status(400).json({
            message: "Login gagal"
        })
    }

    // 3. cek apakah akun sudah aktif
    if (user[0].is_verified !== "aktif") {
        return res.status(403).json({
            message: "Akun belum diverifikasi atau ditolak"
        })
    }

    // 4. cek password pakai bcrypt
    const isMatch = await bcrypt.compare(req.body.password, user[0].password)
    if (!isMatch) {
        return res.status(400).json({
            message: "Login gagal"
        })
    }

    // 5. generate token
    const token = jwt.sign(user[0], "supersecret")

    res.json({
        message: "Login berhasil!",
        token: token
    })
}

export async function register(req, res) {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        return res.status(400).json({ message: "Username, email, dan password wajib diisi" })
    }

    const [existing] = await connection.query(
        "SELECT * FROM users WHERE email = ?", [email]
    )

    if (existing.length) {
        return res.status(400).json({ message: "Email sudah terdaftar" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await connection.query(
        "INSERT INTO users (username, email, password, role, is_verified) VALUES (?, ?, ?, 'user', 'menunggu')",
        [username, email, hashedPassword]
    )

    // notif ke semua super admin
    const [superAdmins] = await connection.query(
        "SELECT id FROM users WHERE role = 'super admin'"
    )

    for (const sa of superAdmins) {
        await connection.query(
            `INSERT INTO notifikasi (id_users, id_laporan, pesan, tipe) 
         VALUES (?, NULL, ?, 'akun_baru')`,
            [sa.id, `Akun baru atas nama ${username} menunggu persetujuan.`]
        )
    }

    res.status(201).json({ message: "Registrasi berhasil. Menunggu verifikasi admin." })
}