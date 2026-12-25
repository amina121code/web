import AppDataSource from '../config/AppDataSource.js'
import Cart from '../entities/Cart.js'
import Order from '../entities/Order.js'

// GET USER ORDERS
export const getOrders = async (req, res) => {
    try {
        const orderRepository = AppDataSource.getRepository(Order)
        const orders = await orderRepository.find({
            where: { user: { id: req.user.id } },
            order: { createdAt: 'DESC' }
        })
        res.json(orders)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// CHECKOUT (MOCK PAYMENT & ORDER CONFIRMATION)
export const checkout = async (req, res) => {
    try {
        const { paymentMethod = 'Mock Card', cardNumber } = req.body

        if (paymentMethod === 'Mock Card' && (!cardNumber || cardNumber.trim().length < 4)) {
            return res.status(400).json({
                message: 'Please enter at least 4 digits for mock card payment'
            })
        }

        const cartRepository = AppDataSource.getRepository(Cart)
        const cartRows = await cartRepository.find({
            where: { user: { id: req.user.id } },
            relations: ['product']
        })

        if (cartRows.length === 0) {
            return res.status(400).json({ message: 'Your cart is empty' })
        }

        const items = cartRows.map((row) => ({
            productId: row.product.id,
            name: row.product.name,
            price: Number(row.product.price),
            quantity: row.quantity
        }))

        const totalAmount = Number(
            items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
        )

        const orderRepository = AppDataSource.getRepository(Order)
        const newOrder = orderRepository.create({
            user: { id: req.user.id },
            items,
            totalAmount,
            paymentMethod,
            status: 'Confirmed'
        })

        const savedOrder = await orderRepository.save(newOrder)

        // Clear user's cart after order confirmation
        await cartRepository.remove(cartRows)

        res.status(201).json({
            message: 'Order confirmed! Thank you for your purchase.',
            order: savedOrder
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
