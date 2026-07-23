import React, { useContext } from 'react'
import './popular.css'
import { ShopContext } from '../../Context/ShopContext'
import Item from '../Item/Item'

const Popular = () => {
    const { all_product, loading } = useContext(ShopContext);

    // Show the first 4 products as the featured "Collection" row
    const popularProducts = all_product.slice(0, 4);

    return (
    <div className='popular'>
        <h1>
            Collection
        </h1>
        <hr />
        {loading ? (
            <p style={{ textAlign: 'center' }}>Loading products...</p>
        ) : popularProducts.length === 0 ? (
            <p style={{ textAlign: 'center' }}>No products yet.</p>
        ) : (
            <div className="popular-item">{popularProducts.map((item) => {
                return (
                  <Item
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    image={item.image}
                    new_price={item.new_price}
                    old_price={item.old_price}
                  />
                )
            })}</div>
        )}
    </div>
    )
}
export default Popular