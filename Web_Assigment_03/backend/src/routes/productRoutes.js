import express from 'express'
import {
    getProducts,
    getCategories,
    createProduct
} from '../controllers/productController.js'

const router = express.Router()

router.get('/', getProducts)
router.get('/categories', getCategories)
router.post('/', createProduct)

export default router
