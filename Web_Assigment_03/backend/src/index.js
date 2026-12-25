import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import AppDataSource from './config/AppDataSource.js'
import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import { seedSampleData } from './controllers/productController.js'

dotenv.config()

const app = express()

// Middleware (must come BEFORE routes)
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/orders', orderRoutes)

// Test route
app.get('/', (req, res) => {
    res.send('Ecommerce API is running')
})

// Start server after database connection
AppDataSource.initialize()
    .then(async () => {
        console.log('Database connected successfully!')
        await seedSampleData()

        app.listen(process.env.PORT || 5000, () => {
            console.log(`Server running on port ${process.env.PORT || 5000}`)
        })
    })
    .catch((error) => {
        console.log('Database connection failed:', error)
    })