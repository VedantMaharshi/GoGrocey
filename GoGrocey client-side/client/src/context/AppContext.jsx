import { createContext, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyProducts } from "../assets/assets";
import { resolveProductImageList } from "../utils/productImage";
import { resolveProductDescription } from "../utils/productFallbacks";
import toast from "react-hot-toast";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;

const normalizeProductList = (list) => {
  if (!Array.isArray(list)) return [];
  return list.map((product) => ({
    ...product,
    image: resolveProductImageList(product?.image),
    description: resolveProductDescription(product),
  }));
};

const buildProductSignature = (product) => {
  return [product?.name, product?.category]
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value) => value !== null && value !== undefined)
    .map((value) => String(value).trim().toLowerCase())
    .join("|");
};

const mergeCatalogProducts = (baseProducts, incomingProducts) => {
  const merged = [...baseProducts];
  const seenIds = new Set(baseProducts.map((product) => product?._id).filter(Boolean));
  const seenSignatures = new Set(baseProducts.map(buildProductSignature));

  for (const product of incomingProducts) {
    const productId = product?._id;
    const signature = buildProductSignature(product);
    const matchingIndex = merged.findIndex((existing) => buildProductSignature(existing) === signature);

    if ((productId && seenIds.has(productId)) || seenSignatures.has(signature)) {
      if (matchingIndex !== -1) {
        merged[matchingIndex] = product;
      }
      continue;
    }

    merged.push(product);
    if (productId) seenIds.add(productId);
    seenSignatures.add(signature);
  }

  return merged;
};

export const AppContext = createContext(null);

const AppContextProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSeller, setIsSeller] = useState(null);
  const [showUserLogin, setShowUserLogin] = useState(false);
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [darkMode, setDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    return savedDarkMode !== null ? JSON.parse(savedDarkMode) : false;
  });

  // Dark mode toggle function
  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const newValue = !prev;
      localStorage.setItem("darkMode", JSON.stringify(newValue));
      return newValue;
    });
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get("/api/product/list");
      const backendProducts = normalizeProductList(response.data?.products || response.data || []);
      const demoProducts = normalizeProductList(dummyProducts);
      setProducts(mergeCatalogProducts(demoProducts, backendProducts));
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts(normalizeProductList(dummyProducts));
    }
  };

  const fetchUserAuth = async () => {
    try {
      const response = await axios.get("/api/user/is-auth");
      if (response.data.success && response.data.user) {
        setUser(response.data.user);
        fetchAddresses();
        fetchOrders();
      } else {
        setUser(null);
        setAddresses([]);
        setOrders([]);
        setCartItems({});
      }
    } catch (error) {
      setUser(null);
      setAddresses([]);
      setOrders([]);
      setCartItems({});
    }
  };

  const fetchProfileData = async () => {
    try {
      const response = await axios.get("/api/user/profile");
      if (response.data.success) {
        // Update user with profile data
        setUser(prev => ({
          ...prev,
          ...response.data.user
        }));
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    }
  };

  const registerUser = async ({ name, email, password }) => {
    try {
      const response = await axios.post("/api/user/register", { name, email, password });
      setUser(response.data.user);
      setShowUserLogin(false);
      toast.success("Registration successful");
      fetchAddresses();
      fetchOrders();
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed";
      toast.error(message);
      throw error;
    }
  };

  const loginUser = async ({ email, password }) => {
    try {
      const response = await axios.post("/api/user/login", { email, password });
      setUser(response.data.user);
      setShowUserLogin(false);
      
      // Restore saved cart items after login
      const savedCart = localStorage.getItem('savedCart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
        toast.success("Cart items restored!");
      }
      
      // Fetch full profile data from backend
      setTimeout(() => fetchProfileData(), 500);
      
      toast.success("Login successful");
      fetchAddresses();
      fetchOrders();
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      toast.error(message);
      throw error;
    }
  };

  const logoutUser = async () => {
    try {
      // Save or clear cart items based on what's in the cart
      if (Object.keys(cartItems).length > 0) {
        localStorage.setItem('savedCart', JSON.stringify(cartItems));
      } else {
        localStorage.removeItem('savedCart'); // Clear if cart is empty
      }
      
      await axios.get("/api/user/logout");
      setUser(null);
      setAddresses([]);
      setOrders([]);
      setCartItems({});
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const fetchSellerAuth = async () => {
    try {
      const response = await axios.get("/api/seller/is-auth");
      if (response.data.success && response.data.seller) {
        setIsSeller(true);
      } else {
        setIsSeller(false);
      }
    } catch (error) {
      setIsSeller(false);
    }
  };

  const registerSeller = async ({ name, email, password }) => {
    try {
      const response = await axios.post("/api/seller/register", { name, email, password });
      toast.success("Seller registered successfully. Please login to continue.");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Seller registration failed";
      toast.error(message);
      throw error;
    }
  };

  const loginSeller = async ({ email, password }) => {
    try {
      const response = await axios.post("/api/seller/login", { email, password });
      setIsSeller(true);
      toast.success("Seller login successful");
      navigate("/seller");
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || "Seller login failed";
      toast.error(message);
      throw error;
    }
  };

  const logoutSeller = async () => {
    try {
      await axios.get("/api/seller/logout");
      setIsSeller(false);
      toast.success("Seller logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Seller logout failed");
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await axios.get("/api/address/get");
      if (response.data?.addresses) {
        setAddresses(response.data.addresses);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
    }
  };

  const addAddress = async (address) => {
    try {
      await axios.post("/api/address/add", { address });
      toast.success("Address saved successfully");
      fetchAddresses();
    } catch (error) {
      const message = error.response?.data?.message || "Failed to save address";
      toast.error(message);
      throw error;
    }
  };

  const fetchOrders = useCallback(async () => {
    try {
      const response = await axios.get("/api/order/user");
      if (response.data?.orders) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  }, []);

  const placeOrder = async ({ items, addressId }) => {
    try {
      await axios.post("/api/order/cod", { items, address: addressId });
      toast.success("Order placed successfully");
      setCartItems({});
      fetchOrders();
      navigate("/my-orders");
    } catch (error) {
      const message = error.response?.data?.message || "Order placement failed";
      toast.error(message);
      throw error;
    }
  };

  // ✅ Blocks out-of-stock products
  const addToCart = (itemId) => {
    const product = products.find((p) => p._id === itemId);
    if (product && !product.inStock) {
      toast.error("This product is out of stock");
      return;
    }
    let cartData = structuredClone(cartItems);
    cartData[itemId] = (cartData[itemId] || 0) + 1;
    setCartItems(cartData);
    toast.success("Added To Cart");
  };

  const updateCartItem = (itemId, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId] = quantity;
    setCartItems(cartData);
    toast.success("Cart Updated");
  };

  const cartCount = () => {
    return Object.values(cartItems).reduce((total, qty) => total + qty, 0);
  };

  const totalCartAmount = () => {
    let totalAmount = 0;
    for (const itemId in cartItems) {
      const product = products.find((p) => p._id === itemId);
      if (product && cartItems[itemId] > 0) {
        totalAmount += cartItems[itemId] * product.offerPrice;
      }
    }
    return Math.floor(totalAmount * 100) / 100;
  };

  const removeFromCart = (itemId) => {
    let cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      cartData[itemId] -= 1;
      if (cartData[itemId] === 0) delete cartData[itemId];
      toast.success("Removed from Cart");
      setCartItems(cartData);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchUserAuth();
    fetchSellerAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setAddresses([]);
      setOrders([]);
      setCartItems({});
    }
  }, [user]);

  const value = {
    navigate,
    user,
    setUser,
    isSeller,
    setIsSeller,
    showUserLogin,
    setShowUserLogin,
    products,
    fetchProducts,
    addToCart,
    updateCartItem,
    cartCount,
    totalCartAmount,
    removeFromCart,
    cartItems,
    searchQuery,
    setSearchQuery,
    axios,
    registerUser,
    loginUser,
    logoutUser,
    fetchSellerAuth,
    registerSeller,
    loginSeller,
    logoutSeller,
    addresses,
    addAddress,
    fetchAddresses,
    orders,
    fetchOrders,
    placeOrder,
    darkMode,
    toggleDarkMode,
    fetchProfileData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;