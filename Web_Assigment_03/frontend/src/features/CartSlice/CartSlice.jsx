import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API_URL = 'http://localhost:5000/api/cart'

const getAuthHeaders = (getState) => {
    const token = getState().auth.token
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    }
}

export const fetchCart = createAsyncThunk(
    'cart/fetchCart',
    async (_, { getState, rejectWithValue }) => {
        try {
            const response = await fetch(API_URL, {
                headers: getAuthHeaders(getState)
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch cart')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const addToCart = createAsyncThunk(
    'cart/addToCart',
    async ({ productId, quantity = 1 }, { getState, rejectWithValue }) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: getAuthHeaders(getState),
                body: JSON.stringify({ productId, quantity })
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add item to cart')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateQuantity = createAsyncThunk(
    'cart/updateQuantity',
    async ({ id, quantity }, { getState, rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: getAuthHeaders(getState),
                body: JSON.stringify({ quantity })
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update quantity')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const removeFromCart = createAsyncThunk(
    'cart/removeFromCart',
    async (id, { getState, rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders(getState)
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to remove item')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    cartItems: [],
    totalBill: 0,
    loading: false,
    error: null
}

const applyCartPayload = (state, action) => {
    state.loading = false
    state.cartItems = action.payload.items
    state.totalBill = action.payload.totalBill
}

const CartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        clearCart: (state) => {
            state.cartItems = []
            state.totalBill = 0
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCart.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchCart.fulfilled, applyCartPayload)
            .addCase(fetchCart.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(addToCart.fulfilled, applyCartPayload)
            .addCase(addToCart.rejected, (state, action) => {
                state.error = action.payload
            })
            .addCase(updateQuantity.fulfilled, applyCartPayload)
            .addCase(updateQuantity.rejected, (state, action) => {
                state.error = action.payload
            })
            .addCase(removeFromCart.fulfilled, applyCartPayload)
            .addCase(removeFromCart.rejected, (state, action) => {
                state.error = action.payload
            })
    }
})

export const { clearCart } = CartSlice.actions

export default CartSlice.reducer
