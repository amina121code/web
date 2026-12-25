
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    quantity: 1
}

export const CounterSlice = createSlice({
    name: 'counter',
    initialState,
    reducers: {
        increment: (state) => {
            state.quantity += 1
        },
        decrement: (state) => {
            if (state.quantity > 1) {
                state.quantity -= 1
            }
        },
        reset: (state) => {
            state.quantity = 1
        }
    }
})

export const { increment, decrement, reset } = CounterSlice.actions

export default CounterSlice.reducer
