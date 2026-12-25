import { configureStore } from '@reduxjs/toolkit'

import authReducer from '../../features/authSlice/authSlice'
import CounterReducer from '../../features/CounterSlice/CounterSlice'
import CartReducer from '../../features/CartSlice/CartSlice'
import productReducer from '../../features/productSlice/productSlice'

export const store = configureStore({
    reducer: {
        auth: authReducer,
        counter: CounterReducer,
        cart: CartReducer,
        products: productReducer
    }
})