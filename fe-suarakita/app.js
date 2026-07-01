import express from "express"
import cors from "cors"
import authRouter from "./routes/authRoute.js"
import laporanRouter from "./routes/laporanRoute.js"
import komentarRouter from "./routes/komentarRoute.js"
import notifikasiRouter from "./routes/notifikasiRoute.js"
import kategoriRouter from "./routes/kategoriRoute.js"
import userRouter from "./routes/userRoute.js"
import statistikRouter from "./routes/statistikRoute.js"
import { jwtMiddleware } from "./middlewares/authMiddleware.js"
import { getProfile } from "./controllers/userController.js"

const app = express()
const port = 5000

// pasang cors sebelum semua route
app.use(cors())

app.use(express.json())
app.use("/uploads", express.static("uploads"))

// publik
app.use("/api/auth", authRouter)

// pakai jwt
app.use("/api/users", jwtMiddleware, userRouter)
app.use("/api/laporan", jwtMiddleware, laporanRouter)
app.get("/api/profile", jwtMiddleware, getProfile)
app.use("/api/komentar", jwtMiddleware, komentarRouter)
app.use("/api/notifikasi", jwtMiddleware, notifikasiRouter)
app.use("/api/kategori", kategoriRouter)
app.use("/api/statistik", jwtMiddleware, statistikRouter)

app.listen(port, () => {
    console.log(`Server jalan di http://localhost:${port}`)
})