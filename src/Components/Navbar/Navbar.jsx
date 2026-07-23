import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../../Context/ShopContext';
import './Navbar.css';
import Logo from '../Assets/Logo.png';
import cart_icon from '../Assets/cart_icon.png';

const Navbar = () => {
    const [menu, setMenu] = useState("shopall");
    const location = useLocation();
    const navigate = useNavigate();
    const { cartItems } = useShop();

    const [user, setUser] = useState(null);

    // Calculate total items in cart
    const totalItems = Object.values(cartItems).reduce((sum, itemCount) => sum + itemCount, 0);

    // Update active menu based on current route
    useEffect(() => {
        const path = location.pathname;
        if (path === '/') setMenu('shopall');
        else if (path.includes('/sarees')) setMenu('sarees');
        else if (path.includes('/kurtas')) setMenu('kurtas');
        else if (path.includes('/weddings')) setMenu('weddings');
    }, [location]);

    // Check login state on mount and whenever route changes
    // (route change covers redirect-after-login/logout without a full reload)
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        setUser(storedUser ? JSON.parse(storedUser) : null);
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    return (
        <div className='navbar'>
            {/* LEFT MENU */}
            <ul className='nav-menu'>
                <li 
                    className={menu === "shopall" ? "active" : ""} 
                    onClick={() => setMenu("shopall")}
                >
                    <Link to='/'>Shop All</Link>
                    {menu === "shopall" && <hr />}
                </li>
                <li 
                    className={menu === "sarees" ? "active" : ""} 
                    onClick={() => setMenu("sarees")}
                >
                    <Link to='/sarees'>Sarees</Link>
                    {menu === "sarees" && <hr />}
                </li>
                <li 
                    className={menu === "kurtas" ? "active" : ""} 
                    onClick={() => setMenu("kurtas")}
                >
                    <Link to='/kurtas'>Kurtas</Link>
                    {menu === "kurtas" && <hr />}
                </li>
                <li 
                    className={menu === "weddings" ? "active" : ""} 
                    onClick={() => setMenu("weddings")}
                >
                    <Link to='/weddings'>Weddings</Link>
                    {menu === "weddings" && <hr />}
                </li>
                
            </ul>

            {/* CENTER LOGO */}
            <div className='nav-logo'>
                <Link to='/'>
                    <img src={Logo} alt="logo" />
                </Link>
                <p>KCC</p>
            </div>

            {/* RIGHT LOGIN & CART */}
            <div className="nav-login-cart">
                {user ? (
                    <div className="nav-user-menu">
                    
                        <Link to='/account'>
                            <button className="login-btn">Hi, {user.name?.split(' ')[0] || 'Account'}</button>
                        </Link>
                        <button className="logout-btn" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                ) : (
                    <Link to='/login'>
                        <button className="login-btn">Login</button>
                    </Link>
                )}
                <Link to='/cart' className="cart-link">
                    <img src={cart_icon} alt="cart" />
                    {totalItems > 0 && (
                        <div className="nav-cart-count">{totalItems}</div>
                    )}
                </Link>
            </div>
        </div>
    );
};

export default Navbar;