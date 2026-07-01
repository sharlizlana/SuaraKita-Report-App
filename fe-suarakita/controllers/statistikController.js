import connection from "../database.js"
// Statistik laporan milik user sendiri - homepage user
export async function getStatistikSaya(req, res) {
    try {
        const [result] = await connection.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as menunggu,
                SUM(CASE WHEN status = 'Dikerjakan' THEN 1 ELSE 0 END) as dikerjakan,
                SUM(CASE WHEN status IN ('Menunggu', 'Dikerjakan') THEN 1 ELSE 0 END) as diproses,
                SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai,
                SUM(CASE WHEN status = 'Ditolak' THEN 1 ELSE 0 END) as ditolak
            FROM laporan
            WHERE id_users = ?
        `, [req.user.id])

        res.json({ data: result[0] })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Statistik semua laporan - dashboard admin
export async function getStatistikAdmin(req, res) {
    try {
        const [result] = await connection.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as menunggu,
                SUM(CASE WHEN status = 'Dikerjakan' THEN 1 ELSE 0 END) as dikerjakan,
                SUM(CASE WHEN status IN ('Menunggu', 'Dikerjakan') THEN 1 ELSE 0 END) as diproses,
                SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai,
                SUM(CASE WHEN status = 'Ditolak' THEN 1 ELSE 0 END) as ditolak
            FROM laporan
        `)

        res.json({ data: result[0] })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Tren laporan 7 hari terakhir - grafik line chart admin
export async function getTrenLaporan(req, res) {
    try {
        const [result] = await connection.query(`
            SELECT 
                DATE(created_at) as tanggal,
                COUNT(*) as jumlah
            FROM laporan
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            GROUP BY DATE(created_at)
            ORDER BY tanggal ASC
        `)

        res.json({ data: result })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Laporan per kategori - pie chart admin
export async function getStatistikKategori(req, res) {
    try {
        const [result] = await connection.query(`
            SELECT 
                k.nama_kategori,
                COUNT(l.id_laporan) as jumlah
            FROM kategori k
            LEFT JOIN laporan l ON k.id_kategori = l.id_kategori
            GROUP BY k.id_kategori, k.nama_kategori
            ORDER BY jumlah DESC
        `)

        res.json({ data: result })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// Laporan per status - bar chart admin
export async function getStatistikPerStatus(req, res) {
    try {
        const [result] = await connection.query(`
            SELECT 
                status,
                COUNT(*) as jumlah
            FROM laporan
            GROUP BY status
        `)

        res.json({ data: result })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}