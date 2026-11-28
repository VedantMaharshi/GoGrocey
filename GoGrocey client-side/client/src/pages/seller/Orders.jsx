import { useEffect, useState, useContext } from 'react';
import { assets } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import OrderProgress from '../../components/OrderProgress';

const Orders = () => {
  const { axios } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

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

  const updateOrderStatus = async (orderId, status) => {
    setUpdatingOrderId(orderId);
    try {
      const { data } = await axios.patch(`/api/order/seller/${orderId}/status`, { status });
      if (!data.success) {
        toast.error(data.message || 'Failed to update order status');
        return;
      }
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? { ...order, status: data.order.status } : order
        )
      );
      toast.success('Order status updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update order status');
      console.error(error);
    } finally {
      setUpdatingOrderId(null);
    }
  };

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
            className="max-w-4xl rounded-md border border-gray-300 p-5 text-gray-800"
          >
            <div className="flex flex-col gap-5 md:grid md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center">
              {/* Items */}
              <div className="flex items-center gap-5">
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
              <div className="flex flex-col gap-1 text-sm">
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
            <OrderProgress
              status={order.status}
              statusHistory={order.statusHistory}
              createdAt={order.createdAt}
              onAdvance={(status) => updateOrderStatus(order._id, status)}
              onCancel={() => updateOrderStatus(order._id, 'Order Cancelled')}
              isUpdating={updatingOrderId === order._id}
            />
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;