import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../features/authSlice/authSlice'

const Navbar = () => {

    const dispatch = useDispatch()
    const navigate = useNavigate()

    // Check whether user is logged in
    const isAuthenticated = useSelector(
        (state) => state.auth.isAuthenticated
    )

    // Logout function
    const handleLogout = () => {
        dispatch(logout())
        navigate('/login')
    }

    return (
        <nav>

            <h2>My Ecommerce</h2>

            <Link to="/">Home</Link> {' '}
            <Link to="/about">About</Link> {' '}
            <Link to="/products">Products</Link> {' '}

            {isAuthenticated ? (
                <>
                    <Link to="/dashboard">Dashboard</Link> {' '}
                    <Link to="/cart">Cart</Link> {' '}
                    <Link to="/orders">Orders</Link> {' '}

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </>
            ) : (
                <>
                    <Link to="/login">Login</Link> {' '}
                    <Link to="/register">Register</Link>
                </>
            )}

        </nav>
    )
}

export default Navbar