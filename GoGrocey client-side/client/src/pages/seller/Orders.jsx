import { useEffect, useState, useContext } from 'react';
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const Orders = () => {
  const { axios } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/order/seller');
      if (data.success) {
        setOrders(data.orders);
      } else {
        toast.error('Failed to fetch orders');
      }
    } catch (error) {
      toast.error('Error fetching orders');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="md:p-10 p-4 flex items-center justify-center h-64">
        <p className="text-gray-500 text-lg">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="md:p-10 p-4 space-y-4 w-full">
      <h2 className="text-lg font-medium">Orders List</h2>

      {orders.length === 0 ? (
        <div className="flex items-center justify-center h-48 border border-gray-200 rounded-md">
          <p className="text-gray-400">No orders yet.</p>
        </div>
      ) : (
        orders.map((order, index) => (
          <div
            key={order._id || index}
            className="flex flex-col md:grid md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center gap-5 p-5 max-w-4xl rounded-md border border-gray-300 text-gray-800"
          >
            {/* Items */}
            <div className="flex gap-5 items-center">
              <img className="w-12 h-12 object-cover opacity-60" src={assets.box_icon} alt="box" />
              <div className="flex flex-col gap-1">
                {order.items.map((item, i) => (
                  <p key={i} className="font-medium text-sm">
                    {item.product?.name || 'Product'}
                    {item.quantity > 1 && (
                      <span className="text-indigo-500"> x {item.quantity}</span>
                    )}
                  </p>
                ))}
              </div>
            </div>

            {/* Address */}
            <div className="text-sm">
              {order.address ? (
                <>
                  <p className="font-medium mb-1">
                    {order.address.firstName} {order.address.lastName}
                  </p>
                  <p className="text-gray-500">
                    {order.address.street}, {order.address.city},{' '}
                    {order.address.state}, {order.address.zipcode},{' '}
                    {order.address.country}
                  </p>
                </>
              ) : (
                <p className="text-gray-400">No address</p>
              )}
            </div>

            {/* Amount */}
            <p className="font-medium text-base text-black/70">
              ₹{order.amount}
            </p>

            {/* Status */}
            <div className="flex flex-col text-sm gap-1">
              <p>
                <span className="font-medium">Method:</span> {order.paymentType}
              </p>
              <p>
                <span className="font-medium">Date:</span>{' '}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p>
                <span className="font-medium">Payment:</span>{' '}
                <span className={order.isPaid ? 'text-green-500' : 'text-red-500'}>
                  {order.isPaid ? 'Paid' : 'Pending'}
                </span>
              </p>
              <p>
                <span className="font-medium">Status:</span>{' '}
                <span className="text-indigo-500">{order.status}</span>
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;