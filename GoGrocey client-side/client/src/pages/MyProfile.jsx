import { useContext, useState, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const MyProfile = () => {
  const { user, setUser, addresses, navigate, axios } = useContext(AppContext);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    age: user?.age || "",
    gender: user?.gender || "",
  });

  // Sync formData whenever user updates
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        age: user.age || "",
        gender: user.gender || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      // Call API to save profile data to backend
      const response = await axios.post("/api/user/update-profile", {
        name: formData.name,
        phone: formData.phone,
        age: formData.age,
        gender: formData.gender
      });
      
      if (response.data.success) {
        setUser(response.data.user);
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      }
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update profile";
      toast.error(message);
    }
  };

  if (!user) {
    return (
      <div className="mt-12 pb-16 px-4 md:px-6 max-w-4xl mx-auto">
        <p className="text-center text-gray-600 text-lg">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="mt-12 pb-16 px-4 md:px-6 max-w-4xl mx-auto">
      <h1 className="myprofiletext-heading text-3xl font-bold mb-8">MY PROFILE</h1>

      {/* Profile Information Section */}
      <div className="bg-white border border-gray-300 rounded-lg p-8 shadow-sm mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-600">Profile Information</h2>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-lg font-medium"
          >
            {isEditing ? "Cancel" : "Edit"}
          </button>
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Enter age"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleSave}
              className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 transition text-white rounded-lg font-medium mt-6"
            >
              Save Changes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600 font-medium">Full Name</p>
              <p className="text-lg text-gray-800 mt-1">{formData.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Email</p>
              <p className="text-lg text-gray-800 mt-1">{formData.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Phone Number</p>
              <p className="text-lg text-gray-800 mt-1">{formData.phone || "Not provided"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Age</p>
              <p className="text-lg text-gray-800 mt-1">{formData.age || "Not provided"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Gender</p>
              <p className="text-lg text-gray-800 mt-1">{formData.gender || "Not provided"}</p>
            </div>
          </div>
        )}
      </div>

      {/* Addresses Section */}
      <div className="bg-white border border-gray-300 rounded-lg p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Addresses</h2>
          <button
            onClick={() => navigate("/add-address")}
            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-lg font-medium"
          >
            Add New Address
          </button>
        </div>

        {addresses && addresses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((address, index) => (
              <div key={address._id || index} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition">
                <p className="font-semibold text-gray-800 mb-2">Address {index + 1}</p>
                <p className="text-gray-600">{address.street || address.address}</p>
                {address.city && <p className="text-gray-500">{address.city}, {address.state} {address.zip}</p>}
                {address.phone && <p className="text-gray-500">Phone: {address.phone}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-300 mb-4">No addresses added yet.</p>
            <button
              onClick={() => navigate("/add-address")}
              className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-lg font-medium"
            >
              Add Your First Address
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
