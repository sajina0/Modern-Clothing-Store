// Collections.jsx
import React from 'react';
import './Collection.css';

/**
 * Collections Component
 * Displays handcrafted categories: Signature Sarees, Modern Kurtas, Complete the Look
 * Fully responsive with smooth hover effects
 */
const Collections = () => {
  // Data array for the three categories (matches the image exactly)
  const categories = [
    {
      id: 1,
      title: 'Signature Sarees',
      description: 'Timeless weaves, handcrafted elegance for every celebration.',
      image: 'https://images.unsplash.com/photo-1610030469668-8d53e47d6684?w=600&h=700&fit=crop',
      alt: 'Handwoven silk saree with traditional border',
      link: '/collections/signature-sarees'
    },
    {
      id: 2,
      title: 'Modern Kurtas',
      description: 'Effortless fusion of comfort, minimalism and artisan charm.',
      image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&h=700&fit=crop',
      alt: 'Contemporary kurta with organic cotton details',
      link: '/collections/modern-kurtas'
    },
    {
      id: 3,
      title: 'Complete the Look',
      description: 'Discover jewellery, clutches & dupattas to elevate your style.',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&h=700&fit=crop',
      alt: 'Artisanal accessories and dupatta set',
      link: '/collections/complete-the-look'
    }
  ];

  return (
    <section className="collections-section">
      <div className="collections-container">
        {/* Header Area */}
        <div className="collections-header">
          <h1 className="collections-title">Collections</h1>
          <p className="collections-tagline">
            ✦ Explore our handcrafted categories designed to bring artisanal beauty to your wardrobe. ✦
          </p>
          <div className="collections-divider" />
        </div>

        {/* Cards Grid */}
        <div className="collections-grid">
          {categories.map((category) => (
            <div key={category.id} className="category-card">
              <div className="card-image-wrapper">
                <img 
                  src={category.image} 
                  alt={category.alt}
                  className="card-image"
                  loading="lazy"
                />
              </div>
              <div className="card-content">
                <h3 className="card-title">{category.title}</h3>
                <p className="card-description">{category.description}</p>
                <a href={category.link} className="discover-link">
                  Discover Collection <span className="arrow-icon">›</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Optional footer note */}
        <div className="collections-footer">
          <p>each piece celebrates heritage & contemporary craft</p>
        </div>
      </div>
    </section>
  );
};

export default Collections;