import React, { useContext } from 'react';
import './ShowCategory.css';
import { ShopContext } from '../Context/ShopContext';
import Item from '../Components/Item/item';

const ShopCategory = (props) => {
  const { all_product } = useContext(ShopContext);
  const selectedCategory = props.category.toLowerCase();

  console.log('SHOP CONTEXT', all_product)
  const filteredProducts = all_product.filter(
    (item) => item.category.toLowerCase() === selectedCategory
  );
  console.log('filteredProducts',filteredProducts)

  return (
    <div className='shop-category'>
      

      <div className="shopcategory-products">
        {filteredProducts.map((item) => (

          <Item 
            key={item.id}
            id={item.id} 
            name={item.name} 
            image={item.image} 
            new_price={item.new_price} 
            old_price={item.old_price} 
          />
        ))}
      </div>
      
      <div className="shopcategory-loadmore">
      
        <p>
          <span>Showing 1-12</span> out of {filteredProducts.length} products
        </p>
      </div>
        Explore More
      </div>
  );
};

export default ShopCategory;