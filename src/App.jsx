import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './Components/Navbar/Navbar'
import Shop from './pages/shop'
import ShopCategory from './pages/ShopCategory'
import Product from './pages/Product'
import Cart from './pages/Cart'
import LoginSignup from './pages/loginsignup'
import Footer from './pages/footor'
import Checkout from './pages/checkout'
import Account from './pages/Account'
import EsewaCallback from './pages/EsewaCallback'
import KhaltiCallback from './pages/KhaltiCallback'
import AdminDashboard from './pages/Admin/AdminDashboard'
import AdminRoute from './pages/Admin/AdminRoute'
import RequireAuth from './Components/RequireAuth/RequireAuth'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      
      <Routes>
        <Route path="/" element={<Shop />} />

        <Route
          path="/sarees"
          element={<ShopCategory category="sarees" />}
        />

        <Route
          path="/kurtas"
          element={<ShopCategory category="kurtas" />}
        />

        <Route
          path="/weddings"
          element={<ShopCategory category="weddings" />}
        />

        <Route path="/product/:productId" element={<Product />} />

        {/* Guests can view/edit their cart now (backed by localStorage);
            only checkout and account actually require login. */}
        <Route path="/cart" element={<Cart />} />

        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          }
        />

        <Route
          path="/account"
          element={
            <RequireAuth>
              <Account />
            </RequireAuth>
          }
        />

        {/* Old placeholder route — real order history now lives at /account */}
        <Route path="/orders" element={<Navigate to="/account" replace />} />

        <Route path="/payment/khalti/callback" element={<KhaltiCallback />} />
        <Route path="/payment/esewa/callback" element={<EsewaCallback />} />
        <Route path="/login" element={<LoginSignup />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}

export default App