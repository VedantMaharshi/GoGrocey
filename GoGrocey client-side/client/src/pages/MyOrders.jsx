import { useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { resolveProductImage } from "../utils/productImage";
import OrderProgress from "../components/OrderProgress";

const MyOrders = () => {
  const { orders, fetchOrders, user } = useContext(AppContext);

  useEffect(() => {
    if (!user) return undefined;

    fetchOrders();
    const refreshInterval = window.setInterval(fetchOrders, 3000);
    return () => window.clearInterval(refreshInterval);
  }, [user, fetchOrders]);

  return (
    <div className="mt-12 pb-16 px-4 md:px-6 max-w-6xl mx-auto">
      <div>
        <h1 className="myorderstext-heading text-2xl font-bold md:text-3xl mb-8">MY ORDERS</h1>
      </div>

      {!user ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">Please log in to view your orders.</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">You have no orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, index) => (
            <div key={order._id || index} className="border border-gray-300 rounded-lg p-6 bg-white shadow-sm">
              {/* Order Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-6 border-b border-gray-200 mb-6">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold text-gray-800">{order._id?.slice(-8).toUpperCase() || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Order Date</p>
                  <p className="font-semibold text-gray-800">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 ">Payment Method</p>
                  <p className="font-semibold text-gray-800">{order.paymentType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Order Status</p>
                  <p className={`font-semibold ${order.status === "Order Cancelled" ? "text-red-600" : "text-green-600"}`}>
                    {order.status}
                  </p>
                </div>
              </div>

              {order.status === "Order Cancelled" && (
                <p className="mt-4 rounded-md border border-red-300 bg-red-50 p-4 font-bold text-red-700">
                  Sorry but your order has been cancelled by{" "}
                  {order.cancelledBy?.name || "the seller"} because the products you have
                  ordered are out of stock, we are extremely sorry and disappointed about the
                  problem &amp; inconvenience caused to you. We will recommend you to place the
                  same order again and our team will make sure that you will get a dedicated
                  and responsible seller who will provide your essential products to your
                  doorstep without any further difficulties or delays, or you can also contact
                  us for further assistance regarding your orders.
                </p>
              )}

              <OrderProgress
                status={order.status}
                statusHistory={order.statusHistory}
                createdAt={order.createdAt}
              />

              {/* Delivery Address */}
              {order.address && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-sm font-semibold text-gray-800 mb-2">DELIVERY ADDRESS</p>
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">{order.address.firstName} {order.address.lastName}</p>
                    <p>{order.address.street}</p>
                    <p>{order.address.city}, {order.address.state} {order.address.zipCode}</p>
                    <p>{order.address.country}</p>
                    <p className="mt-2">📧 {order.address.email}</p>
                    <p>📱 {order.address.phone}</p>
                  </div>
                </div>
              )}

              {/* Order Items */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-gray-800 mb-4">ORDER ITEMS</p>
                <div className="space-y-4">
                  {order.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img 
                          src={resolveProductImage(item.product?.image?.[0]) || ""} 
                          alt="productImage" 
                          className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                        />
                      </div>
                      
                      {/* Product Details */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{item.product?.name || "Product"}</h3>
                        <p className="text-sm text-gray-600 mt-1">{item.product?.category || "Category"}</p>
                        <p className="text-sm text-gray-600 mt-1">Weight: {item.product?.weight || "N/A"}</p>
                      </div>

                      {/* Quantity and Price */}
                      <div className="text-right">
                        <p className="text-sm text-gray-400">Quantity: <span className="font-semibold text-gray-800">{item.quantity}</span></p>
                        <p className="text-sm text-gray-400 mt-1">Unit Price: <span className="font-semibold text-gray-800">₹{item.product?.offerPrice || 0}</span></p>
                        <p className="text-lg font-bold text-indigo-600 mt-2">₹{(item.product?.offerPrice || 0) * item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Total */}
              <div className="pt-6 border-t border-gray-200">
                <div className="flex justify-end">
                  <div className="w-full md:w-80">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Subtotal:</span>
                        <span className="text-gray-800 font-medium">₹{Math.round(order.amount / 1.02)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Tax (2%):</span>
                        <span className="text-gray-800 font-medium">₹{Math.round(order.amount - Math.round(order.amount / 1.02))}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-gray-200">
                        <span className="font-semibold text-gray-800">Total Amount:</span>
                        <span className="text-lg font-bold text-indigo-600">₹{order.amount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
