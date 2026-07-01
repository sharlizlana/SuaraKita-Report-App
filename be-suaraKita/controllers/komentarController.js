import connection from "../database.js"

// GET komentar by laporan — ambil parent + replies
export async function getKomentarByLaporan(req, res) {
    try {
        const { id_laporan } = req.params

        const [laporan] = await connection.query(
            "SELECT * FROM laporan WHERE id_laporan = ?", [id_laporan]
        )
        if (!laporan.length) {
            return res.status(404).json({ message: "Laporan tidak ditemukan" })
        }

        // ambil semua komentar flat
        const [komentar] = await connection.query(`
            SELECT k.*, u.username, u.foto_profile, u.role
            FROM komentar k
            JOIN users u ON k.id_users = u.id
            WHERE k.id_laporan = ?
            ORDER BY k.tanggal ASC
        `, [id_laporan])

        // susun jadi nested (parent + replies)
        const parentMap = {}
        const result = []

        komentar.forEach(k => {
            k.replies = []
            parentMap[k.id_komentar] = k
        })

        komentar.forEach(k => {
            if (k.id_parent) {
                parentMap[k.id_parent]?.replies.push(k)
            } else {
                result.push(k)
            }
        })

        res.json({ message: "Berhasil", data: result })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// CREATE komentar - support reply (id_parent opsional)
export async function createKomentar(req, res) {
    try {
        const { id_laporan } = req.params
        const { isi_komentar, id_parent } = req.body
        const id_users = req.user.id

        if (!isi_komentar) {
            return res.status(400).json({ message: "isi komentar tidak boleh kosong" })
        }

        const [laporan] = await connection.query(
            "SELECT id_laporan, id_users, judul FROM laporan WHERE id_laporan = ?",
            [id_laporan]
        )
        if (!laporan.length) {
            return res.status(404).json({ message: "laporan tidak ditemukan" })
        }

        const [result] = await connection.query(
            "INSERT INTO komentar (id_users, id_laporan, isi_komentar, id_parent) VALUES (?, ?, ?, ?)",
            [id_users, id_laporan, isi_komentar, id_parent ?? null]
        )

        const pemilikLaporan = laporan[0].id_users

        // notif ke pemilik komentar parent (kalau reply)
        if (id_parent) {
            const [parentKomentar] = await connection.query(
                "SELECT id_users FROM komentar WHERE id_komentar = ?", [id_parent]
            )
            if (parentKomentar.length && parentKomentar[0].id_users !== id_users) {
                await connection.query(
                    "INSERT INTO notifikasi (id_users, id_laporan, pesan, tipe) VALUES (?, ?, ?, 'komentar')",
                    [parentKomentar[0].id_users, id_laporan,
                    `${req.user.username} membalas komentar Anda pada laporan "${laporan[0].judul}"`]
                )
            }
        } else {
            // notif ke pemilik laporan (kalau bukan dia sendiri yang komentar)
            if (pemilikLaporan !== id_users) {
                await connection.query(
                    "INSERT INTO notifikasi (id_users, id_laporan, pesan, tipe) VALUES (?, ?, ?, 'komentar')",
                    [pemilikLaporan, id_laporan,
                    `${req.user.username} berkomentar di laporan kamu: "${laporan[0].judul}"`]
                )
            }

            // notif ke semua admin & super admin (kalau yang komentar bukan admin)
            if (req.user.role === "user") {
                const [admins] = await connection.query(
                    "SELECT id FROM users WHERE role IN ('admin', 'super admin')"
                )
                for (const admin of admins) {
                    await connection.query(
                        "INSERT INTO notifikasi (id_users, id_laporan, pesan, tipe) VALUES (?, ?, ?, 'komentar')",
                        [admin.id, id_laporan,
                        `${req.user.username} berkomentar pada laporan "${laporan[0].judul}"`]
                    )
                }
            }
        }

        res.status(201).json({
            message: "komentar berhasil ditambahkan",
            id: result.insertId
        })

   } catch (error) {
    console.error("ERROR createKomentar:", error.message); // ← tambah ini
    res.status(500).json({ message: error.message })
}
}


// UPDATE komentar - hanya pemilik
export async function updateKomentar(req, res) {
    try {
        const { id_komentar } = req.params
        const { isi_komentar } = req.body

        if (!isi_komentar) {
            return res.status(400).json({ message: "isi_komentar wajib diisi" })
        }

        const [existing] = await connection.query(
            "SELECT * FROM komentar WHERE id_komentar = ?", [id_komentar]
        )
        if (!existing.length) {
            return res.status(404).json({ message: "Komentar tidak ditemukan" })
        }

        if (existing[0].id_users !== req.user.id) {
            return res.status(403).json({ message: "Akses ditolak. Bukan komentar milikmu." })
        }

        await connection.query(
            "UPDATE komentar SET isi_komentar = ? WHERE id_komentar = ?",
            [isi_komentar, id_komentar]
        )

        res.json({ message: "Komentar berhasil diupdate" })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// DELETE komentar - pemilik atau admin & super admin
export async function deleteKomentar(req, res) {
    try {
        const { id_komentar } = req.params

        const [existing] = await connection.query(
            "SELECT * FROM komentar WHERE id_komentar = ?", [id_komentar]
        )
        if (!existing.length) {
            return res.status(404).json({ message: "Komentar tidak ditemukan" })
        }

        if (req.user.role === "user" && existing[0].id_users !== req.user.id) {
            return res.status(403).json({ message: "Akses ditolak. Bukan komentar milikmu." })
        }

        await connection.query(
            "DELETE FROM komentar WHERE id_komentar = ?", [id_komentar]
        )

        res.json({ message: "Komentar berhasil dihapus" })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}