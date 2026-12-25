import express from 'express'
import authMiddleware from './authMiddleware.js'
import {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem
} from '../controllers/cartController.js'

const router = express.Router()

router.use(authMiddleware)

router.get('/', getCart)
router.post('/', addToCart)
router.put('/:id', updateCartItem)
router.delete('/:id', removeCartItem)

export default router
