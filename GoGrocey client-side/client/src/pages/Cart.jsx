import { useContext, useState, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Cart = () => {
  const {
    products,
    navigate,
    cartCount,
    totalCartAmount,
    cartItems,
    removeFromCart,
    updateCartItem,
    addresses,
    fetchAddresses,
    placeOrder,
    user,
  } = useContext(AppContext);

  const [cartArray, setCartArray] = useState([]);
  const [addressList, setAddressList] = useState([]);
  const [showAddress, setShowAddress] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentOption, setPaymentOption] = useState("COD");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const getCart = () => {
    const tempArray = [];
    for (const key in cartItems) {
      const product = products.find((product) => product._id === key);
      if (!product) continue;
      tempArray.push({ ...product, quantity: cartItems[key] });
    }
    setCartArray(tempArray);
  };

  useEffect(() => {
    if (products.length > 0 && cartItems) {
      getCart();
    }
  }, [products, cartItems]);

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  useEffect(() => {
    setAddressList(addresses);
    if (addresses.length > 0) {
      if (!selectedAddress) {
        setSelectedAddress(addresses[0]);
      }
    } else {
      setSelectedAddress(null);
    }
  }, [addresses]);

  useEffect(() => {
    if (!user) {
      setShowAddress(false);
      setSelectedAddress(null);
      setAddressList([]);
    }
  }, [user]);

  const placeOrderHandler = async () => {
    if (!user) {
      toast.error("Please login to place an order");
      return;
    }
    if (!cartArray.length) {
      toast.error("Your cart is empty");
      return;
    }
    if (!selectedAddress?._id) {
      toast.error("Please add or select an address first");
      return;
    }

    setIsPlacingOrder(true);
    const items = cartArray.map((product) => ({
      product: product._id,
      quantity: product.quantity,
    }));

    try {
      await placeOrder({ items, addressId: selectedAddress._id });
    } catch (error) {
      console.error("Place order failed:", error);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return products.length > 0 && cartItems ? (
    <div className="flex flex-col md:flex-row py-16 max-w-6xl w-full px-6 mx-auto">
      <div className="flex-1 max-w-4xl">
        <h1 className="shoppingcart-heading text-3xl font-medium mb-6 text-white dark:text-black">
          Shopping Cart <span className="text-sm text-indigo-500 dark:text-indigo-500">{cartCount()} Items</span>
        </h1>

        <div className="grid grid-cols-[2fr_1fr_1fr] text-gray-600 dark:text-black-300 text-base font-medium pb-3">
          <p className="proddetails-heading text-left">Product Details</p>
          <p className="subtotal-heading text-center">Subtotal</p>
          <p className="action-heading text-center">Action</p>
        </div>

        {cartArray.map((product, index) => (
          <div key={product._id || index} className="grid grid-cols-[2fr_1fr_1fr] text-white dark:text-black items-center text-sm md:text-base font-medium pt-3">
            <div className="flex items-center md:gap-6 gap-3">
              <div onClick={() => { navigate(`/product/${product.category.toLowerCase()}/${product._id}`); scrollTo(0, 0); }} className="cursor-pointer w-24 h-24 flex items-center justify-center border border-gray-300 dark:border-gray-600 rounded overflow-hidden">
                <img className="max-w-full h-full object-cover" src={product.image[0]} alt={product.name} />
              </div>
              <div>
                <p className="cartprodname-heading hidden md:block font-semibold text-white dark:text-black">{product.name}</p>
                <div className="cartprodweightandqtytext-heading font-normal text-white dark:text-black">
                  <p>weight: <span>{product.weight || "N/A"}</span></p>
                  <div className="flex items-center gap-2">
                    <p>Qty:</p>
                    <select onChange={(e) => updateCartItem(product._id, Number(e.target.value))} value={cartItems[product._id]} className="outline-none bg-white dark:bg-gray-700 text-white dark:text-white border border-gray-300 dark:border-gray-600">
                      {Array(cartItems[product._id] > 9 ? cartItems[product._id] : 9).fill("").map((_, optionIndex) => (
                        <option key={optionIndex} value={optionIndex + 1}>{optionIndex + 1}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <p className="cartprodsubtotal-heading text-center">₹{product.offerPrice * product.quantity}</p>
            <button onClick={() => removeFromCart(product._id)} className="cursor-pointer mx-auto">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="m12.5 7.5-5 5m0-5 5 5m5.833-2.5a8.333 8.333 0 1 1-16.667 0 8.333 8.333 0 0 1 16.667 0" stroke="#FF532E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ))}

        <button onClick={() => { navigate('/products'); scrollTo(0, 0); }} className="group cursor-pointer flex items-center mt-8 gap-2 text-indigo-500 dark:text-blue-600 font-medium">
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.09 5.5H1M6.143 10 1 5.5 6.143 1" stroke="#615fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Continue Shopping
        </button>
      </div>

      <div className="max-w-[360px] w-full bg-gray-100/40 dark:bg-gray-800 p-5 max-md:mt-16 border border-gray-300/70 dark:border-gray-700">
        <h2 className="text-xl md:text-xl font-medium text-white dark:text-white">Order Summary</h2>
        <hr className="border-gray-300 dark:border-gray-700 my-5" />

        <div className="mb-6">
          <p className="text-sm font-medium uppercase text-white dark:text-white">Delivery Address</p>
          <div className="relative flex justify-between items-start mt-2">
            <p className="text-white dark:text-white text-sm">
              {selectedAddress ? `${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state}, ${selectedAddress.country}` : "No address found"}
            </p>
            <button onClick={() => setShowAddress(!showAddress)} className="text-indigo-500 hover:underline cursor-pointer text-sm text-indigo-600 dark:text-indigo-400">ADD</button>
            {showAddress && (
              <div className="absolute top-12 py-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-sm w-full z-10">
                {addressList.length > 0 ? (
                  <>
                    {addressList.map((item, index) => (
                      <p key={item._id || index} onClick={() => { setSelectedAddress(item); setShowAddress(false); }} className="text-gray-600 dark:text-gray-300 p-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">
                        {item.street}, {item.city}, {item.state}, {item.country}
                      </p>
                    ))}
                    <p onClick={() => { setShowAddress(false); navigate('/add-address'); }} className="text-indigo-500 dark:text-indigo-400 p-2 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-center cursor-pointer">Add Address</p>
                  </>
                ) : (
                  <p onClick={() => navigate('/add-address')} className="text-indigo-500 dark:text-indigo-400 p-2 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-center cursor-pointer">Add Address</p>
                )}
              </div>
            )}
          </div>

          <p className="text-sm font-medium uppercase mt-6 text-gray-700 dark:text-white">Payment Method</p>

          <select onChange={(e) => setPaymentOption(e.target.value)} className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white px-3 py-2 mt-2 outline-none">
            <option value="COD">Cash On Delivery</option>
            <option value="Online">Online Payment</option>
          </select>
        </div>

        <hr className="border-gray-300 dark:border-gray-700" />

        <div className="text-gray-600 dark:text-white mt-4 space-y-2">
          <p className="flex justify-between">
            <span>Price</span><span>₹{totalCartAmount()}</span>
          </p>
          <p className="flex justify-between">
            <span>Shipping Fee</span><span className="text-green-600 dark:text-green-400">Free</span>
          </p>
          <p className="flex justify-between">
            <span>Tax (2%)</span><span>₹{(totalCartAmount() * 2) / 100}</span>
          </p>
          <p className="flex justify-between text-lg font-medium mt-3 text-gray-800 dark:text-white">
            <span>Total Amount:</span><span>₹{totalCartAmount() + (totalCartAmount() * 2) / 100}</span>
          </p>
        </div>

        <button 
          onClick={placeOrderHandler} 
          disabled={isPlacingOrder || !user || !cartArray.length || !selectedAddress}
          className="w-full py-3 mt-6 cursor-pointer bg-indigo-500 text-white font-medium hover:bg-indigo-600 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isPlacingOrder ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Placing Order...
            </span>
          ) : (
            paymentOption === "COD" ? "Place Order" : "Proceed to Pay"
          )}
        </button>
      </div>
    </div>
  ) : null;
};

export default Cart
