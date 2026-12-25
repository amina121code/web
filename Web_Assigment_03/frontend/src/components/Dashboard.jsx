import { memo } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

const Dashboard = () => {
    const user = useSelector((state) => state.auth.user)

    return (
        <div>
            <h2>Dashboard</h2>

            {user && (
                <div>
                    <p>Welcome, <strong>{user.username}</strong>!</p>
                    <p>Email: {user.email}</p>
                </div>
            )}

            <div>
                <Link to="/products">Browse Products</Link> {' | '}
                <Link to="/cart">View Cart</Link> {' | '}
                <Link to="/orders">My Orders</Link>
            </div>
        </div>
    )
}

export default memo(Dashboard)
