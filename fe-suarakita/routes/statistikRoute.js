import express from "express"
import {
    getStatistikSaya,
    getStatistikAdmin,
    getTrenLaporan,
    getStatistikKategori,
    getStatistikPerStatus
} from "../controllers/statistikController.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"

const router = express.Router()

// user - statistik laporan sendiri
router.get("/saya", roleMiddleware("user"), getStatistikSaya)

// admin & super admin
router.get("/admin", roleMiddleware("admin", "super admin"), getStatistikAdmin)
router.get("/tren", roleMiddleware("admin", "super admin"), getTrenLaporan)
router.get("/kategori", roleMiddleware("admin", "super admin"), getStatistikKategori)
router.get("/status", roleMiddleware("admin", "super admin"), getStatistikPerStatus)

export default router