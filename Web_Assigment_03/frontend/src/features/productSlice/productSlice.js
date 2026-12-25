import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API_URL = 'http://localhost:5000/api/products'

export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async ({ search = '', category = 'All' } = {}, { rejectWithValue }) => {
        try {
            const params = new URLSearchParams()
            if (search) params.append('search', search)
            if (category && category !== 'All') params.append('category', category)

            const queryString = params.toString()
            const url = queryString ? `${API_URL}?${queryString}` : API_URL

            const response = await fetch(url)
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch products')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const fetchCategories = createAsyncThunk(
    'products/fetchCategories',
    async (_, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/categories`)
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch categories')
            }

            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    items: [],
    categories: [],
    loading: false,
    error: null
}

const productSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false
                state.items = action.payload
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.categories = action.payload
            })
    }
})

export default productSlice.reducer
