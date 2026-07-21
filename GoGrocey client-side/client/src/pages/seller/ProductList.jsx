import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import { assets } from '../../assets/assets';
import { resolveProductImage } from '../../utils/productImage';

const ProductList = () => {
  const { products, axios, fetchProducts } = useContext(AppContext);

  const toggleStock = async (id, currentStock) => {
    try {
      const { data } = await axios.post('/api/product/stock', {
        id,
        inStock: !currentStock,
      });
      if (data.success) {
        toast.success(`Product marked as 
          ${!currentStock ? 'In Stock' : 'Out of Stock'}`);
        await fetchProducts(); // refresh product list
      } else {
        toast.error('Failed to update stock');
      }
    } catch (error) {
      toast.error('Error updating stock');
      console.error(error);
    }
  };

  return (
    <div className="flex-1 py-10 flex flex-col justify-between">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-4 text-lg font-medium">All Products</h2>
        <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          <table className="md:table-auto table-fixed w-full overflow-hidden">
            <thead className="text-gray-900 text-sm text-left">
              <tr>
                <th className="px-4 py-3 font-semibold truncate">Product</th>
                <th className="px-4 py-3 font-semibold truncate">Category</th>
                <th className="px-4 py-3 font-semibold truncate hidden md:table-cell">Selling Price</th>
                <th className="px-4 py-3 font-semibold truncate">In Stock</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-500">
              {products.map((product) => (
                <tr key={product._id} className={`border-t border-gray-500/20 transition-all ${!product.inStock ? 'opacity-50 bg-gray-50' : ''}`}>
                  
                  {/* Product */}
                  <td className="md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3 truncate">
                    <div className="border border-gray-300 rounded overflow-hidden">
                      <img
                        src={resolveProductImage(product.image?.[0]) || assets.g_cart_icon}
                        alt="Product"
                        className="w-16 h-16 object-cover"
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = assets.g_cart_icon; }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="truncate max-sm:hidden">{product.name}</span>
                      {!product.inStock && (
                        <span className="text-xs text-red-400 font-medium">Out of Stock</span>
                      )}
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-3">{product.category}</td>

                  {/* Price */}
                  <td className="px-4 py-3 hidden md:table-cell">₹{product.offerPrice}</td>

                  {/* Toggle */}
                  <td className="px-4 py-3">
                    <label className="relative inline-flex items-center cursor-pointer gap-3">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={product.inStock}
                        onChange={() => toggleStock(product._id, product.inStock)}
                      />
                      <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200"></div>
                      <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductList;