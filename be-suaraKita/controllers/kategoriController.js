import connection from "../database.js"

// GET semua kategori - semua role
export async function getAllKategori(req, res) {
    try {
        const [kategori] = await connection.query(
            "SELECT * FROM kategori"
        )
        res.json({
            message: "Berhasil",
            data: kategori
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// GET kategori by ID - semua role
export async function getKategoriById(req, res) {
    try {
        const { id } = req.params
        const [kategori] = await connection.query(
            "SELECT * FROM kategori WHERE id_kategori = ?", [id]
        )

        if (!kategori.length) {
            return res.status(404).json({ message: "Kategori tidak ditemukan" })
        }

        res.json({
            message: "Berhasil",
            data: kategori[0]
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}