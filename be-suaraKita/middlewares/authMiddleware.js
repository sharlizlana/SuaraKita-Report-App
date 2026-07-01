import jwt from "jsonwebtoken"

export function jwtMiddleware(req, res, next) {
    // 1. ambil header authorization
    const authHeader = req.headers["authorization"]
    const token = authHeader && authHeader.split(" ")[1] // format: "Bearer <token>"

    // 2. cek token ada atau tidak
    if (!token) {
        return res.status(401).json({
            message: "Token tidak ditemukan"
        })
    }

    // 3. verifikasi token
    try {
        const decoded = jwt.verify(token, "supersecret")
        req.user = decoded  // simpan data user ke req, bisa dipakai di controller
        next()
    } catch (err) {
        return res.status(403).json({
            message: "Token tidak valid"
        })
    }
}