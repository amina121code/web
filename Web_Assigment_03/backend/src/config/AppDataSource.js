import { DataSource } from 'typeorm'
import dotenv from 'dotenv'

import Category from '../entities/Category.js'
import Product from '../entities/Product.js'
import User from '../entities/User.js'
import Cart from '../entities/Cart.js'
import Order from '../entities/Order.js'

dotenv.config()

const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    synchronize: true,
    logging: false,

    entities: [
        Category,
        Product,
        User,
        Cart,
        Order
    ]
})

export default AppDataSource
