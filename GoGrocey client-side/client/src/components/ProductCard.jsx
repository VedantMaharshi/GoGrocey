import { useContext } from 'react';
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets';
import { resolveProductImage } from '../utils/productImage';

const ProductCard = ({ product }) => {
  const { navigate, addToCart, cartItems, removeFromCart } = useContext(AppContext);
  const imageSrc = resolveProductImage(product?.image?.[0]) || assets.g_cart_icon;
  const outOfStock = !product.inStock;

  return (product && (
    <div
      onClick={() => navigate(`/products/${product.category.toLowerCase()}/${product._id}`)}
      className={`border border-gray-500/20 dark:border-gray-600 rounded-md md:px-4 px-3 py-2 bg-white dark:bg-gray-800 min-w-56 max-w-56 w-full relative
        ${outOfStock ? 'opacity-60' : ''}`}
    >
      {/* Out of Stock Badge */}
      {outOfStock && (
        <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded">
          Out of Stock
        </div>
      )}

      <div className="group cursor-pointer flex items-center justify-center px-2">
        <img
          className="group-hover:scale-105 transition max-w-26 md:max-w-36"
          src={imageSrc}
          alt={product.name}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = assets.g_cart_icon }}
        />
      </div>

      <div className="text-gray-600 dark:text-gray-400 text-sm">
        <p className="dark:text-gray-400">{product.category}</p>
        <p className="text-white dark:text-white font-medium text-lg truncate w-full">{product.name}</p>
        <div className="flex items-center gap-0.5">
          {Array(5).fill('').map((_, i) => (
            <img key={i} src={i < 4 ? assets.star_icon : assets.star_dull_icon} alt="rating" className='w-3 md:w-3.5' />
          ))}
          <p className="text-white dark:text-gray-400">(4)</p>
        </div>

        <div className="flex items-end justify-between mt-3">
          <p className="md:text-xl text-base font-medium text-indigo-500 dark:text-indigo-400">
            ₹{product.offerPrice} <span className="text-white dark:text-white md:text-sm text-xs line-through">₹{product.price}</span>
          </p>

          <div className="text-indigo-500 dark:text-indigo-400" onClick={(e) => e.stopPropagation()}>
            {outOfStock ? (
              // Out of stock — show disabled button
              <button
                disabled
                className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 md:w-[80px] w-[64px] h-[34px] rounded text-gray-400 dark:text-gray-500 text-xs font-medium cursor-not-allowed"
              >
                No Stock
              </button>
            ) : !cartItems[product._id] ? (
              // In stock, not in cart
              <button
                className="flex items-center justify-center gap-1 bg-indigo-100 dark:bg-indigo-900 border border-indigo-300 dark:border-indigo-700 md:w-[80px] w-[64px] h-[34px] rounded text-indigo-600 dark:text-white font-medium cursor-pointer"
                onClick={() => addToCart(product._id)}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M.583.583h2.333l1.564 7.81a1.17 1.17 0 0 0 1.166.94h5.67a1.17 1.17 0 0 0 1.167-.94l.933-4.893H3.5m2.333 8.75a.583.583 0 1 1-1.167 0 .583.583 0 0 1 1.167 0m6.417 0a.583.583 0 1 1-1.167 0 .583.583 0 0 1 1.167 0" stroke="#615fff" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Add
              </button>
            ) : (
              // In stock, already in cart
              <div className="flex items-center justify-center gap-2 md:w-20 w-16 h-[34px] bg-indigo-500/25 dark:bg-indigo-900/50 rounded select-none">
                <button onClick={() => removeFromCart(product._id)} className="cursor-pointer text-md px-2 h-full text-white dark:text-white">-</button>
                <span className="w-5 text-center text-white dark:text-white">{cartItems[product._id]}</span>
                <button onClick={() => addToCart(product._id)} className="cursor-pointer text-md px-2 h-full text-white dark:text-white">+</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  ));
};

export default ProductCard;