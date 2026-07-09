// Footer.jsx
import React from 'react';
import './footor.css';
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                {/* Newsletter Section */}
                <div className="newsletter-section">
                    <h2 className="newsletter-title">Join the Modern Muse</h2>
                    <p className="newsletter-text">
                        Subscribe to receive exclusive early access to new collections, seasonal styling tips, and artisanal stories.
                    </p>
                    
                    <p className="newsletter-terms">
                        By subscribing, you agree to our <a href="#">Privacy Policy</a> and <a href="#">Terms of Service</a>.
                    </p>
                </div>

                {/* Main Footer Content */}
                <div className="footer-main">
                    {/* Brand Section */}
                    <div className="footer-brand">
                        <h3 className="brand-name">KCC</h3>
                        <p className="brand-description">
                            Celebrating the heritage of Indian and Nepali textiles through a contemporary lens. 
                            Artisan-made, ethically sourced, and timelessly designed.
                        </p>
                       <div className="social-icons">
                         <a href="https://facebook.com" className="social-icon" target="_blank" rel="noreferrer">
                         <FaFacebookF />
                         </a>

                         <a href="https://instagram.com" className="social-icon" target="_blank" rel="noreferrer">
                         <FaInstagram />
                         </a>

                         <a href="https://twitter.com" className="social-icon" target="_blank" rel="noreferrer">
                         <FaTwitter />
                         </a>
                      </div>
                    </div>

                    {/* Collections Links */}
                    <div className="footer-links">
                        <h4 className="links-title">COLLECTIONS</h4>
                        <ul>
                            <li><a href="#">The Silk Edit</a></li>
                            <li><a href="#">Cotton Staples</a></li>
                            <li><a href="#">Wedding</a></li>
                            <li><a href="#">Tailoring Cloth</a></li>
                            <li><a href="#">New Arrivals</a></li>
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div className="footer-links">
                        <h4 className="links-title">SUPPORT</h4>
                        <ul>
                            <li><a href="#">Shipping & Returns</a></li>
                            <li><a href="#">Fabric Care Guide</a></li>
                            <li><a href="#">Size Guide</a></li>
                            <li><a href="#">Contact Us</a></li>
                        </ul>
                    </div>

                    {/* Store Info */}
                    <div className="footer-store">
                        <h4 className="links-title">OUR STORE</h4>
                        <p className="store-address">
                            Kalash Creation Collection<br />
                            Dhobighat . Lalitpur<br />
                            Nepal
                        </p>
                        <p className="store-hours">
                            <strong>Opening Hours:</strong><br />
                            Sun - Sat: 10:00 AM - 7:00 PM
                        </p>
                    </div>
                </div>

                {/* Copyright Section */}
                <div className="footer-bottom">
                    <p className="copyright">
                        © 2026 Women Clothing Store. All rights reserved. Designed for the graceful.
                    </p>
                    <div className="footer-bottom-links">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Use</a>
                        <a href="#">Cookies</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;