import './App.css'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './components/Home'
import Cart from './components/Cart'
import Orders from './components/Orders'
import Products from './components/Products'
import Dashboard from './components/Dashboard'

import Login from './components/Login'
import Register from './components/Register'
import PrivateRoute from './components/PrivateRoute'
import Navbar from './components/Navbar.jsx'
import { Navigate } from 'react-router-dom'

const About = lazy(() => import('./components/About.jsx'))

function App() {

  return (
    <BrowserRouter>
     <Navbar />
      <Suspense fallback={<h2>Loading...</h2>}>
        
<Routes>

    {/* Public routes */}

    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/products" element={<Products />} />

    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    {/* Protected routes */}

    <Route element={<PrivateRoute />}>

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Orders />} />

    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />

</Routes>

      </Suspense>
    </BrowserRouter>
  )
}

export default App