import express from "express"
import {
    getProfile,
    updateProfile,
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    verifikasiUser
} from "../controllers/userController.js"
import { roleMiddleware } from "../middlewares/roleMiddleware.js"
import { upload } from "../middlewares/uploadMiddleware.js"

const userRouter = express.Router()

// profile sendiri - semua role
userRouter.get("/profile", getProfile)
userRouter.put("/profile", upload.single("foto_profile"), updateProfile);

// CRUD user - super admin only
userRouter.get("/", roleMiddleware("super admin"), getAllUsers)
userRouter.get("/:id", roleMiddleware("super admin"), getUserById)
userRouter.post("/", roleMiddleware("super admin"), createUser)
userRouter.put("/:id", roleMiddleware("super admin"), updateUser)
userRouter.delete("/:id", roleMiddleware("super admin"), deleteUser)

// verifikasi - super admin only
userRouter.patch("/:id/verifikasi", roleMiddleware("super admin"), verifikasiUser)

export default userRouter