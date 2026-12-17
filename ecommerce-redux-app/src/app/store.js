import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "../features/products/productsSlice";
import cartReducer from "../features/cart/cartSlice";
import authReducer from "../features/auth/authSlice";
import ordersReducer from "../features/orders/ordersSlice";

const loadState = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  const state = store.getState();

  localStorage.setItem("redux_cart", JSON.stringify(state.cart));
  localStorage.setItem("redux_preferences", JSON.stringify(state.products.preferences));
  localStorage.setItem("redux_user", JSON.stringify(state.auth.user));
  localStorage.setItem("redux_orders", JSON.stringify(state.orders.items));

  return result;
};

const actionLogger = () => (next) => (action) => {
  console.log("[Redux Action]", action.type);
  return next(action);
};

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
  },
  preloadedState: {
    cart: loadState("redux_cart", { items: [] }),
    auth: { user: loadState("redux_user", null) },
    orders: { items: loadState("redux_orders", []) },
    products: {
      ids: [],
      entities: {},
      status: "idle",
      error: null,
      preferences: loadState("redux_preferences", {
        category: "all",
        sort: "default",
        search: "",
      }),
    },
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(actionLogger, persistenceMiddleware),
});