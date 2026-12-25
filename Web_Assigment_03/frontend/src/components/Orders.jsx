import { memo, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

const Orders = () => {
    const location = useLocation()
    const token = useSelector((state) => state.auth.token)

    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const confirmation = location.state?.confirmation
    const confirmedOrderId = location.state?.orderId

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/orders', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to load orders')
                }

                setOrders(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchOrders()
    }, [token])

    return (
        <div>
            <h2>Orders</h2>

            {confirmation && (
                <p>
                    <strong>{confirmation}</strong> (Order #{confirmedOrderId})
                </p>
            )}

            {loading && <p>Loading orders...</p>}
            {error && <p>{error}</p>}

            {!loading && orders.length === 0 ? (
                <p>No orders placed yet.</p>
            ) : (
                orders.map((order) => (
                    <div key={order.id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
                        <p>
                            <strong>Order #{order.id}</strong> — Status: {order.status} — Payment: {order.paymentMethod}
                        </p>
                        <p>Total: ${Number(order.totalAmount).toFixed(2)}</p>
                        <ul>
                            {order.items.map((item, idx) => (
                                <li key={idx}>
                                    {item.name} x {item.quantity} (${Number(item.price).toFixed(2)})
                                </li>
                            ))}
                        </ul>
                    </div>
                ))
            )}
        </div>
    )
}

export default memo(Orders)
