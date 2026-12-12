import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Loader, ArrowLeft, Package, CheckCircle, Truck, Clock } from "lucide-react";
import toast from "react-hot-toast";

const OrderPage = () => {
  const { id } = useParams();
  const { userInfo } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get(`/api/orders/${id}`, config);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userInfo) {
      fetchOrder();
    }
  }, [id, userInfo]);

  const trackingSteps = [
    { label: "Processing", description: "Order received", icon: Clock },
    { label: "Confirmed", description: "Payment and order confirmed", icon: CheckCircle },
    { label: "Shipped", description: "Package dispatched", icon: Truck },
    { label: "Out for delivery", description: "Courier is on the way", icon: Package },
    { label: "Delivered", description: "Package delivered", icon: CheckCircle },
  ];

  const statusIndex = trackingSteps.findIndex(
    (step) => step.label === (order?.status || "Processing")
  );
  const activeStatusIndex = statusIndex >= 0 ? statusIndex : 0;
  const isCancelled = order?.status === "Cancelled";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader className="animate-spin text-indigo-600" size={64} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl inline-block mb-6 font-medium">
          {error}
        </div>
        <div>
          <Link to="/profile" className="text-indigo-600 hover:underline flex items-center justify-center gap-2">
            <ArrowLeft size={16} /> Back to Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-8 px-2 sm:px-4 animate-in fade-in">
      <Link to="/profile" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium mb-6 transition">
        <ArrowLeft size={18} /> Back to My Orders
      </Link>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-2/3">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Order Details</h1>
          <p className="text-gray-500 mb-8">Order ID: <span className="font-mono bg-gray-100 px-2 py-1 rounded text-sm">{order._id}</span></p>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Where is my order?</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                isCancelled
                  ? "bg-red-100 text-red-700"
                  : order.status === "Delivered"
                    ? "bg-green-100 text-green-700"
                    : "bg-indigo-100 text-indigo-700"
              }`}>
                {order.status || "Processing"}
              </span>
            </div>

            {isCancelled ? (
              <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl p-4 text-sm font-medium">
                This order has been cancelled.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-2">
                {trackingSteps.map((step, index) => {
                  const StepIcon = step.icon;
                  const complete = index <= activeStatusIndex;
                  const current = index === activeStatusIndex;

                  return (
                    <div key={step.label} className="text-center">
                      <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center border-2 transition ${
                        complete
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "bg-white border-gray-200 text-gray-400"
                      } ${current ? "ring-4 ring-indigo-100" : ""}`}>
                        <StepIcon size={18} />
                      </div>
                      <p className={`mt-2 text-xs font-semibold ${complete ? "text-gray-900" : "text-gray-400"}`}>
                        {step.label}
                      </p>
                      <p className="hidden sm:block mt-1 text-[10px] text-gray-400">
                        {step.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-4">
              <Clock className="text-indigo-500" /> Order Tracking
            </h2>

            <div className="space-y-4">
              {trackingSteps.map((step, index) => {
                const isActive = index === activeStatusIndex;
                const isCompleted = index < activeStatusIndex;
                const isError = isCancelled && index === activeStatusIndex;

                return (
                  <div key={index} className={`flex items-center gap-4 p-4 rounded-lg transition-all duration-300 ${isActive ? "bg-indigo-50" : ""}`}>
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full ${isCompleted ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                      {isError ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      ) : (
                        <step.icon className={`w-5 h-5 ${isCompleted ? "text-white" : "text-indigo-600"}`} />
                      )}
                    </div>
                    <div className="flex-grow">
                      <div className="text-sm font-medium text-gray-900">{step.label}</div>
                      <div className="text-sm text-gray-500">{step.description}</div>
                    </div>
                    {isCompleted && (
                      <div className="text-indigo-600 font-semibold text-sm">
                        Completed
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {isCancelled && (
              <div className="mt-4 text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div className="mt-2 text-sm font-medium text-red-600">
                  Order Cancelled
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-4">
              <Package className="text-indigo-500" /> Items in Order
            </h2>

            {order.orderItems?.length ? (
              <div className="space-y-4">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                    <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={item.image || "/product-placeholder.svg"}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "/product-placeholder.svg";
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <Link
                        to={`/product/${item.product || item._id}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">Qty: {item.qty}</p>
                    </div>
                    <div className="font-bold text-gray-900">
                      ${(item.qty * item.price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Order is empty</p>
            )}
          </div>
        </div>

        <div className="md:w-1/3">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
            
            <div className="space-y-3 mb-6 pb-6 border-b border-gray-100">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span>${order.itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>$0.00</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-black text-indigo-600">${order.totalPrice.toFixed(2)}</span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-sm text-center font-medium text-gray-600">
              Paid on {new Date(order.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
