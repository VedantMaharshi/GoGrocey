import { useContext } from 'react'
import { AppContext } from '../context/AppContext'
import ProductCard from './ProductCard';

const BestSeller = () => {
const {products}=useContext(AppContext);
  return (
    <div className='mt-16'>
      <p className='section-title text-2xl font-medium md:text-3xl'>BEST SELLERS</p>
      <div className='my-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 
      lg:grid-cols-5 gap-9 items-center justify-center'>
        {products
        .filter((product)=>product.inStock !== false)
        .slice(0,5)
        .map((product,index)=>(<ProductCard key={index} product={product} />))}
      </div>
    </div>
  )
}

export default BestSeller
