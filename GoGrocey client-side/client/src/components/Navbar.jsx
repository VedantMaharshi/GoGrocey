import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../context/AppContext';
import { useContext } from 'react';
import { assets } from '../assets/assets';

const Navbar = () => {
    const [open, setOpen] = React.useState(false);
    const {
        user,
        logoutUser,
        navigate,
        setShowUserLogin,
        cartCount,
        searchQuery,
        setSearchQuery,
        darkMode,
        toggleDarkMode
    } = useContext(AppContext);
    useEffect(() => {
        if (searchQuery.length > 0) {
        navigate("/products");
        }
    }, [searchQuery]);  

    return (
        <nav className="flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b border-gray-300 bg-white relative transition-all">
            <Link to={'/'}>
                <h1 className="text-4xl font-bold text-indigo-600">🛒GoGrocey</h1>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-8">
                <Link to={"/"} className="navbar-link">Home</Link>
                <Link to={"/products"} className="navbar-link">All Products</Link>

                <div className="hidden lg:flex items-center text-sm gap-2 border border-gray-300 px-3 rounded-full">
                    <input onChange={(e) => setSearchQuery(e.target.value)} className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500" type="text" placeholder="Search products" />
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10.836 10.615 15 14.695" stroke="#7A7B7D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
                        <path clip-rule="evenodd" d="M9.141 11.738c2.729-1.136 4.001-4.224 2.841-6.898S7.67.921 4.942 2.057C2.211 3.193.94 6.281 2.1 8.955s4.312 3.92 7.041 2.783" stroke="#7A7B7D" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>

                <div onClick={() => navigate('/cart')} className="relative cursor-pointer">
                   <img src={assets.cart_icon} alt="" className="w-6.5 h-6.5" />
                    <button className="absolute -top-2 -right-3 text-xs text-white bg-black w-[18px] h-[18px] rounded-full">{cartCount()}</button>
                </div>

                {user ? (
                    <>
                     <div className='relative group'>
                        <img src={assets.profile_icon} alt="" className="w-10" />
                        <ul className='hidden group-hover:block absolute top-10 right-0 bg-white shadow-md rounded-md border border-gray-300 py-2 z-40 text-sm w-40'>
                            <li onClick={() => navigate('/my-profile')} 
                            className='p-2.5 cursor-pointer hover:bg-gray-100'>My Profile</li>
                            <li onClick={() => navigate('/my-orders')} 
                            className='p-2.5 cursor-pointer hover:bg-gray-100'>My Orders</li>
                            <li onClick={toggleDarkMode} className='p-2.5 cursor-pointer hover:bg-gray-100'>
                              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                            </li>
                            <li onClick={logoutUser} className='p-2.5 cursor-pointer hover:bg-gray-100'>Logout</li>
                        </ul>
                        </div>
                    </>
                ):(
                    <button onClick={() => {setShowUserLogin(true)}}
                        className="cursor-pointer px-6 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full">
                        Login
                    </button>
                )}
            </div>

            <button onClick={() => open ? setOpen(false) : setOpen(true)} aria-label="Menu" className="sm:hidden">
                {/* Menu Icon SVG */}
                <svg width="21" height="15" viewBox="0 0 21 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="21" height="1.5" rx=".75" fill="#426287" />
                    <rect x="8" y="6" width="13" height="1.5" rx=".75" fill="#426287" />
                    <rect x="6" y="13" width="15" height="1.5" rx=".75" fill="#426287" />
                </svg>
            </button>

            {/* Mobile Menu */}
            <div className={`${open ? 'flex' : 'hidden'} absolute top-[60px] left-0 w-full bg-white shadow-md py-4 flex-col items-start gap-2 px-5 text-sm md:hidden`}>
                <Link to={"/"} className="navbar-link">Home</Link>
                <Link to={"/products"} className="navbar-link">AllProducts</Link>
                {user ? (
                    <>
                     <div className='relative group'>
                        <img src={assets.profile_icon} alt="" className="w-10" />
                        <ul className='hidden group-hover:block absolute top-10 right-0 bg-white shadow-md rounded-md border border-gray-300 py-2 z-40 text-sm w-40'>
                            <li onClick={() => navigate('/my-profile')} 
                            className='p-2.5 cursor-pointer hover:bg-gray-100'>My Profile</li>
                            <li onClick={() => navigate('/my-orders')} 
                            className='p-2.5 cursor-pointer hover:bg-gray-100'>My Orders</li>
                            <li onClick={toggleDarkMode} className='p-2.5 cursor-pointer hover:bg-gray-100'>
                              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                            </li>
                            <li onClick={logoutUser} className='p-2.5 cursor-pointer hover:bg-gray-100'>Logout</li>
                        </ul>
                        </div>
                    </>
                ):(
                    <button onClick={() => {setShowUserLogin(true)}} className="cursor-pointer px-6 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full">
                        Login
                    </button>
                )}
            </div>

        </nav>
    )
}

export default Navbar
