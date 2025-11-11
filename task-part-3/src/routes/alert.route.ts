import { Router } from "express"
import { alertController } from "../controllers/alert.controller"

const router = Router()

router.get("/companies/:id/alerts/low-stock", alertController)

export default router
