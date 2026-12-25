
import AppDataSource from '../config/AppDataSource.js'
import User from '../entities/User.js'

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// REGISTER
export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }

        const userRepository = AppDataSource.getRepository(User)

        const existingUser = await userRepository.findOne({
            where: { email }
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = userRepository.create({
            username,
            email,
            password: hashedPassword
        })

        await userRepository.save(newUser)

        res.status(201).json({
            message: 'Registration successful'
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        const userRepository = AppDataSource.getRepository(User)

        const user = await userRepository.findOne({
            where: { email }
        })

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        )

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
        )

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
