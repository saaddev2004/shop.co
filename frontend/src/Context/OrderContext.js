import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../utils/api";
import { useAuth } from "./AuthContext";

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated, isAdminAuthenticated } = useAuth();

  useEffect(() => {
    let active = true;
    setOrders([]);
    setError(false);
    setLoading(isAuthenticated);
    if (!isAuthenticated) return;
    api
      .get(isAdminAuthenticated ? "/orders" : "/orders/my-orders")
      .then(({ data }) => {
        if (!active) return;
        if (data.success) setOrders(data.orders);
        else setError(true);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdminAuthenticated, user?.id]);

  const addOrder = async (orderData) => {
    try {
      const { data } = await api.post("/orders", orderData);
      if (data.success) {
        setOrders((prev) => [data.order, ...prev]);
        return { success: true, order: data.order };
      }
      return { success: false, message: data.message || "Failed to place order" };
    } catch (error) {
      console.error("Order creation failed:", error);
      return { success: false, message: error.response?.data?.message || "Failed to place order" };
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId || o.id === orderId ? data.order || { ...o, status: newStatus } : o,
          ),
        );
        return { success: true };
      }
    } catch (error) {
      console.error("Order update failed:", error);
      return { success: false };
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      const { data } = await api.delete(`/orders/${orderId}`);
      if (data.success) {
        setOrders((prev) => prev.filter((o) => o._id !== orderId));
        return { success: true };
      }
    } catch (error) {
      console.error("Order deletion failed:", error);
      return { success: false };
    }
  };

  return (
    <OrderContext.Provider value={{ orders, loading, error, addOrder, updateOrderStatus, deleteOrder }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => useContext(OrderContext);
