import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './Components/Navbar/Navbar'
import Shop from './pages/shop'
import ShopCategory from './pages/ShopCategory'
import Product from './pages/Product'
import Cart from './pages/Cart'
import LoginSignup from './pages/loginsignup'
import Footer from './pages/footor'
import Order from './Components/Order/Order'
import Checkout from './pages/Checkout'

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
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Order />} />
        <Route path="/login" element={<LoginSignup />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}

export default App