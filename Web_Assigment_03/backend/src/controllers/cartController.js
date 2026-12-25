import AppDataSource from '../config/AppDataSource.js'
import Cart from '../entities/Cart.js'
import Product from '../entities/Product.js'

// Helper to build cart response for a user
const buildCartResponse = async (userId) => {
    const cartRepository = AppDataSource.getRepository(Cart)

    const cartRows = await cartRepository.find({
        where: { user: { id: userId } },
        relations: ['product', 'product.category'],
        order: { id: 'ASC' }
    })

    const items = cartRows.map((row) => ({
        id: row.id,
        productId: row.product.id,
        name: row.product.name,
        price: Number(row.product.price),
        category: row.product.category?.name || '',
        quantity: row.quantity
    }))

    const totalBill = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    )

    return { items, totalBill: Number(totalBill.toFixed(2)) }
}

// GET USER CART
export const getCart = async (req, res) => {
    try {
        const cart = await buildCartResponse(req.user.id)
        res.json(cart)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// ADD TO CART
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body
        const qty = Number(quantity)

        if (!productId || qty < 1) {
            return res.status(400).json({ message: 'Valid productId and quantity are required' })
        }

        const productRepository = AppDataSource.getRepository(Product)
        const product = await productRepository.findOne({ where: { id: productId } })

        if (!product) {
            return res.status(404).json({ message: 'Product not found' })
        }

        const cartRepository = AppDataSource.getRepository(Cart)
        let cartItem = await cartRepository.findOne({
            where: {
                user: { id: req.user.id },
                product: { id: productId }
            }
        })

        if (cartItem) {
            cartItem.quantity += qty
        } else {
            cartItem = cartRepository.create({
                user: { id: req.user.id },
                product: { id: productId },
                quantity: qty
            })
        }

        await cartRepository.save(cartItem)
        const cart = await buildCartResponse(req.user.id)
        res.status(201).json(cart)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// UPDATE CART ITEM QUANTITY
export const updateCartItem = async (req, res) => {
    try {
        const cartId = Number(req.params.id)
        const qty = Number(req.body.quantity)

        if (qty < 1) {
            return res.status(400).json({ message: 'Quantity must be at least 1' })
        }

        const cartRepository = AppDataSource.getRepository(Cart)
        const cartItem = await cartRepository.findOne({
            where: {
                id: cartId,
                user: { id: req.user.id }
            }
        })

        if (!cartItem) {
            return res.status(404).json({ message: 'Cart item not found' })
        }

        cartItem.quantity = qty
        await cartRepository.save(cartItem)

        const cart = await buildCartResponse(req.user.id)
        res.json(cart)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// REMOVE CART ITEM
export const removeCartItem = async (req, res) => {
    try {
        const cartId = Number(req.params.id)
        const cartRepository = AppDataSource.getRepository(Cart)

        const cartItem = await cartRepository.findOne({
            where: {
                id: cartId,
                user: { id: req.user.id }
            }
        })

        if (!cartItem) {
            return res.status(404).json({ message: 'Cart item not found' })
        }

        await cartRepository.remove(cartItem)

        const cart = await buildCartResponse(req.user.id)
        res.json(cart)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
