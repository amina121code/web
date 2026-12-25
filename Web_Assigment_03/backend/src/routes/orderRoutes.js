import express from 'express'
import authMiddleware from './authMiddleware.js'
import { getOrders, checkout } from '../controllers/orderController.js'

const router = express.Router()

router.use(authMiddleware)

router.get('/', getOrders)
router.post('/checkout', checkout)

export default router
