import connection from "../database.js"
import bcrypt from "bcrypt"

export async function getProfile(req, res) {
    try {
        const userId = req.user.id
        const [user] = await connection.query(
            "SELECT id, username, email, role FROM users WHERE id = ?", [userId]
        )

        if (!user.length) {
            return res.status(404).json({
                message: "user tidak ditemukan"
            })
        }

        res.status(200).json({
            message: "berhasil akses profile",
            data: user[0]
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

// GET ALL USERS
export async function getAllUsers(req, res) {
    try {
        const [users] = await connection.query(
            "SELECT id, username, email, role, is_verified, foto_profile, created_at FROM users"
        )

        res.json({
            message: "berhasil",
            data: users
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

// GET USER BY ID
export async function getUserById(req, res) {
    try {
        const { id } = req.params
        const [user] = await connection.query(
            "SELECT id, username, email, role, is_verified, created_at FROM users WHERE id = ?", [id]
        )

        if (user.length === 0) {
            return res.status(404).json({
                message: "user tidak ditemukan"
            })
        }

        res.json({
            message: "berhasil",
            data: user[0]
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

// CREATE USER
export async function createUser(req, res) {
    const { username, email, password, role } = req.body
    const [existing] = await connection.query(
        "SELECT * FROM users WHERE email = ?", [email]
    )

    if (existing.length > 0) {
        return res.status(400).json({
            message: "email sudah digunakan"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await connection.query(
        "INSERT INTO users (username, email, password, role, is_verified) VALUES (?, ?, ?, ?, ?)",
        [username, email, hashedPassword, role, "aktif"]
    )

    res.status(201).json({
        message: "user berhasil dibuat"
    })
}

// UPDATE USER
export async function updateUser(req, res) {
    try {
        const { id } = req.params
        const { username, email, role, is_verified } = req.body

        const [user] = await connection.query(
            "SELECT * FROM users WHERE id = ?", [id]
        )

        if (user.length === 0) {
            return res.status(404).json({
                message: "user tidak ditemukan"
            })
        }

        const newUsername = username || user[0].username
        const newEmail = email || user[0].email
        const newRole = role || user[0].role
        const newIsVerified = is_verified || user[0].is_verified

        await connection.query(
            `UPDATE users SET username = ?, email = ?, role = ?, is_verified = ? WHERE id = ?`,
            [newUsername, newEmail, newRole, newIsVerified, id]
        )

        res.json({
            message: "user berhasil diupdate"
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

// DELETE USER
export async function deleteUser(req, res) {
    try {
        const { id } = req.params
        const [user] = await connection.query(
            "SELECT * FROM users WHERE id = ?", [id]
        )

        if (user.length === 0) {
            return res.status(404).json({
                message: "user tidak ditemukan"
            })
        }

        await connection.query(
            "DELETE FROM users WHERE id = ?", [id]
        )

        res.json({
            message: "user berhasil dihapus"
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

export async function updateProfile(req, res) {
    try {
        const userId = req.user.id;
        const { username, email, password } = req.body;
        const foto_profile = req.file ? req.file.filename : null;

        const [user] = await connection.query(
            "SELECT * FROM users WHERE id = ?", [userId]
        );

        if (user.length === 0) {
            return res.status(404).json({ message: "user tidak ditemukan" });
        }

        const newUsername = username || user[0].username;
        const newEmail = email || user[0].email;
        const newFoto = foto_profile || user[0].foto_profile;

        let newPassword = user[0].password;
        if (password) {
            newPassword = await bcrypt.hash(password, 10);
        }

        await connection.query(
            `UPDATE users SET username = ?, email = ?, password = ?, foto_profile = ? WHERE id = ?`,
            [newUsername, newEmail, newPassword, newFoto, userId]
        );

        res.json({ message: "profile berhasil diupdate" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// Verifikasi user - super admin
export async function verifikasiUser(req, res) {
    try {
        const { id } = req.params
        const { is_verified } = req.body

        if (!["aktif", "ditolak", "menunggu"].includes(is_verified)) {
            return res.status(400).json({ message: "Status tidak valid" })
        }

        const [user] = await connection.query(
            "SELECT * FROM users WHERE id = ?", [id]
        )

        if (!user.length) {
            return res.status(404).json({ message: "User tidak ditemukan" })
        }

        await connection.query(
            "UPDATE users SET is_verified = ? WHERE id = ?",
            [is_verified, id]
        )

        // notif ke user yang diverifikasi
        let pesan = ""
        if (is_verified === "aktif") {
            pesan = `Akun Anda telah diverifikasi dan aktif. Selamat bergabung di Suara Kita!`
        } else if (is_verified === "ditolak") {
            pesan = `Maaf, akun Anda ditolak oleh Admin. Silakan hubungi pihak berwenang untuk informasi lebih lanjut.`
        }

        if (pesan) {
            await connection.query(
                `INSERT INTO notifikasi (id_users, id_laporan, pesan, tipe) VALUES (?, NULL, ?, 'akun_baru')`,
                [id, pesan]
            )
        }

        res.json({ message: `Status user diubah menjadi ${is_verified}` })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}