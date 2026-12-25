import { memo, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
    fetchCart,
    updateQuantity,
    removeFromCart,
    clearCart
} from '../features/CartSlice/CartSlice'

const Cart = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const { cartItems, totalBill, loading, error } = useSelector((state) => state.cart)
    const token = useSelector((state) => state.auth.token)

    const [paymentMethod, setPaymentMethod] = useState('Mock Card')
    const [cardNumber, setCardNumber] = useState('')
    const [checkoutError, setCheckoutError] = useState('')

    useEffect(() => {
        dispatch(fetchCart())
    }, [dispatch])

    const handleCheckout = async (e) => {
        e.preventDefault()
        setCheckoutError('')

        try {
            const response = await fetch('http://localhost:5000/api/orders/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ paymentMethod, cardNumber })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Checkout failed')
            }

            dispatch(clearCart())
            navigate('/orders', {
                state: {
                    confirmation: data.message,
                    orderId: data.order.id
                }
            })
        } catch (err) {
            setCheckoutError(err.message)
        }
    }

    return (
        <div>
            <h2>Shopping Cart</h2>

            {loading && <p>Loading cart...</p>}
            {error && <p>{error}</p>}

            {cartItems.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <>
                    <table border="1" cellPadding="8">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Quantity</th>
                                <th>Subtotal</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cartItems.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.name}</td>
                                    <td>{item.category}</td>
                                    <td>${Number(item.price).toFixed(2)}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                                            }
                                            disabled={item.quantity <= 1}
                                        >
                                            -
                                        </button>{' '}
                                        {item.quantity}{' '}
                                        <button
                                            onClick={() =>
                                                dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                                            }
                                        >
                                            +
                                        </button>
                                    </td>
                                    <td>${(item.price * item.quantity).toFixed(2)}</td>
                                    <td>
                                        <button onClick={() => dispatch(removeFromCart(item.id))}>
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <h3>Total Bill: ${Number(totalBill).toFixed(2)}</h3>

                    <hr />

                    <h3>Checkout (Mock Payment)</h3>
                    <form onSubmit={handleCheckout}>
                        <label>
                            Payment Method:{' '}
                            <select
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                                <option value="Mock Card">Mock Card</option>
                                <option value="Cash on Delivery">Cash on Delivery</option>
                            </select>
                        </label>

                        <br /><br />

                        {paymentMethod === 'Mock Card' && (
                            <>
                                <input
                                    type="text"
                                    placeholder="Enter mock card number (e.g. 4242)"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    required
                                />
                                <br /><br />
                            </>
                        )}

                        <button type="submit">Pay & Place Order</button>
                    </form>

                    {checkoutError && <p>{checkoutError}</p>}
                </>
            )}
        </div>
    )
}

export default memo(Cart)
