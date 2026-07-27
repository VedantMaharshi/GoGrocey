import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const AddAddress = () => {
  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    phone: "",
  });
  const [isLoading, setIsLoading] = React.useState(false);
  const { addAddress, user, addresses, fetchAddresses } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      phone: "",
    });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to save your address");
      return;
    }

    setIsLoading(true);
    try {
      await addAddress(formData);
      toast.success("Address added successfully!");
      resetForm();
      navigate("/cart");
    } catch (error) {
      console.error("Address save error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-12 px-4 md:px-6 mb-12">
      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Section - Form */}
        <div className="flex-1">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-700 mb-6">Add New Address</h2>
            <form onSubmit={submitHandler} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-600 font-medium mb-2">First Name *</label>
                <input 
                  type="text" 
                  name="firstName" 
                  value={formData.firstName} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-2">Last Name *</label>
                <input 
                  type="text" 
                  name="lastName" 
                  value={formData.lastName} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div className="col-span-2">
                <label className="block text-gray-600 font-medium mb-2">Email *</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div className="col-span-2">
                <label className="block text-gray-600 font-medium mb-2">Street Address *</label>
                <input 
                  type="text" 
                  name="street" 
                  value={formData.street} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-2">City *</label>
                <input 
                  type="text" 
                  name="city" 
                  value={formData.city} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-2">State *</label>
                <input 
                  type="text" 
                  name="state" 
                  value={formData.state} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-2">Zip Code *</label>
                <input 
                  type="text" 
                  name="zipCode" 
                  value={formData.zipCode} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-2">Country *</label>
                <input 
                  type="text" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div className="col-span-2">
                <label className="block text-gray-600 font-medium mb-2">Phone Number *</label>
                <input 
                  type="tel" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleChange} 
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-indigo-500" 
                  required 
                />
              </div>

              <div className="col-span-2 flex gap-3">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-400 text-white font-medium py-2 rounded-md transition"
                >
                  {isLoading ? "Saving..." : "Save Address"}
                </button>
                <button 
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 rounded-md transition"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Section - Illustration */}
        <div className="hidden lg:flex lg:flex-1 items-center justify-center">
          <img src={assets.add_address_image} alt="Address Illustration" className="w-full max-w-xs rounded-lg shadow-md" />
        </div>
      </div>

      {/* Saved Addresses Section */}
      {addresses && addresses.length > 0 && (
        <div className="mt-12">
          <h2 className="saveaddresstext-heading text-2xl font-semibold mb-6">Your Saved Addresses ({addresses.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {addresses.map((address, index) => (
              <div key={address._id || index} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-indigo-500">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {address.firstName} {address.lastName}
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Email:</span> {address.email}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Phone:</span> {address.phone}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Address:</span> {address.street}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  {address.city}, {address.state} {address.zipCode}
                </p>
                <p className="text-sm text-gray-600">
                  {address.country}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-12 flex gap-4 flex-wrap justify-center">
        <button 
          onClick={() => navigate("/cart")}
          className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium px-8 py-3 rounded-md transition"
        >
          Proceed to Checkout
        </button>
        <button 
          onClick={() => navigate("/")}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium px-8 py-3 rounded-md transition"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default AddAddress;
