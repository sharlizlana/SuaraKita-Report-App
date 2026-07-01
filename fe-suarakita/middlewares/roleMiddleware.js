export function roleMiddleware(...allowedRoles) {
    return (req, res, next) => {
        // req.user sudah diisi oleh jwtMiddleware sebelumnya
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        // cek apakah role user termasuk yang diizinkan
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Akses ditolak. Role kamu tidak memiliki izin."
            })
        }

        next()
    }
}