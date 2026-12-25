import AppDataSource from '../config/AppDataSource.js'
import Product from '../entities/Product.js'
import Category from '../entities/Category.js'

// GET ALL PRODUCTS (with optional search & category filter)
export const getProducts = async (req, res) => {
    try {
        const { search, category } = req.query
        const productRepository = AppDataSource.getRepository(Product)

        const query = productRepository
            .createQueryBuilder('product')
            .leftJoinAndSelect('product.category', 'category')

        if (search) {
            query.andWhere(
                '(LOWER(product.name) LIKE :search OR LOWER(product.description) LIKE :search)',
                { search: `%${search.toLowerCase()}%` }
            )
        }

        if (category && category !== 'All') {
            query.andWhere('category.name = :category', { category })
        }

        query.orderBy('product.id', 'ASC')

        const products = await query.getMany()
        res.json(products)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
    try {
        const categoryRepository = AppDataSource.getRepository(Category)
        const categories = await categoryRepository.find({ order: { id: 'ASC' } })
        res.json(categories)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, categoryId } = req.body

        if (!name || !price || !categoryId) {
            return res.status(400).json({
                message: 'Name, price, and categoryId are required'
            })
        }

        const categoryRepository = AppDataSource.getRepository(Category)
        const category = await categoryRepository.findOne({ where: { id: categoryId } })

        if (!category) {
            return res.status(404).json({ message: 'Category not found' })
        }

        const productRepository = AppDataSource.getRepository(Product)
        const product = productRepository.create({
            name,
            description,
            price,
            category
        })

        const savedProduct = await productRepository.save(product)
        res.status(201).json(savedProduct)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// SEED INITIAL CATEGORIES & PRODUCTS IF EMPTY
export const seedSampleData = async () => {
    const categoryRepository = AppDataSource.getRepository(Category)
    const productRepository = AppDataSource.getRepository(Product)

    const existingCount = await productRepository.count()
    if (existingCount > 0) return

    const categoryNames = ['Electronics', 'Clothing', 'Books', 'Home']
    const savedCategories = {}

    for (const name of categoryNames) {
        let cat = await categoryRepository.findOne({ where: { name } })
        if (!cat) {
            cat = categoryRepository.create({ name })
            cat = await categoryRepository.save(cat)
        }
        savedCategories[name] = cat
    }

    const sampleProducts = [
        { name: 'Wireless Mouse', description: 'Ergonomic Bluetooth mouse', price: 29.99, category: savedCategories['Electronics'] },
        { name: 'Mechanical Keyboard', description: 'Compact RGB keyboard', price: 79.99, category: savedCategories['Electronics'] },
        { name: 'USB-C Hub', description: '6-in-1 multiport adapter', price: 39.50, category: savedCategories['Electronics'] },
        { name: 'Cotton T-Shirt', description: '100% organic cotton crew neck', price: 19.99, category: savedCategories['Clothing'] },
        { name: 'Denim Jacket', description: 'Classic slim fit jacket', price: 64.00, category: savedCategories['Clothing'] },
        { name: 'Running Sneakers', description: 'Lightweight everyday trainers', price: 89.99, category: savedCategories['Clothing'] },
        { name: 'Clean Code', description: 'Handbook of Agile Software Craftsmanship', price: 34.99, category: savedCategories['Books'] },
        { name: 'JavaScript: The Good Parts', description: 'Essential JS reference', price: 24.99, category: savedCategories['Books'] },
        { name: 'Ceramic Coffee Mug', description: '350ml matte finish mug', price: 14.50, category: savedCategories['Home'] },
        { name: 'Desk Lamp', description: 'LED lamp with adjustable brightness', price: 42.00, category: savedCategories['Home'] }
    ]

    for (const item of sampleProducts) {
        const product = productRepository.create(item)
        await productRepository.save(product)
    }

    console.log('Sample categories and products seeded!')
}
