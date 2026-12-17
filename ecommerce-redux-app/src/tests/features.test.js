import { describe, it, expect, vi, afterEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";

import cartReducer, {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  selectCartSubtotal,
  selectCartTotal,
} from "../features/cart/cartSlice";

import productsReducer, {
  fetchProducts,
  selectFilteredProducts,
  setSearch,
} from "../features/products/productsSlice";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Cart reducers and selectors", () => {
  it("adds a product to the cart", () => {
    const product = { id: 1, title: "Test Product", price: 100 };

    const state = cartReducer({ items: [] }, addToCart(product));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);
  });

  it("increases and decreases product quantity", () => {
    const product = { id: 1, title: "Test Product", price: 100 };

    let state = cartReducer({ items: [] }, addToCart(product));
    state = cartReducer(state, increaseQuantity(1));

    expect(state.items[0].quantity).toBe(2);

    state = cartReducer(state, decreaseQuantity(1));

    expect(state.items[0].quantity).toBe(1);
  });

  it("calculates cart subtotal and total", () => {
    const state = {
      cart: {
        items: [
          { id: 1, price: 100, quantity: 2 },
          { id: 2, price: 50, quantity: 1 },
        ],
      },
    };

    expect(selectCartSubtotal(state)).toBe(250);
    expect(selectCartTotal(state)).toBe(262.5);
  });
});

describe("Product selectors", () => {
  it("filters products by search text", () => {
    const productsState = productsReducer(undefined, {
      type: "products/fetchProducts/fulfilled",
      payload: [
        {
          id: 1,
          title: "Laptop",
          price: 500,
          category: "electronics",
          rating: { rate: 4 },
        },
        {
          id: 2,
          title: "T-Shirt",
          price: 20,
          category: "clothing",
          rating: { rate: 3 },
        },
      ],
    });

    const state = { products: productsState };
    const updatedState = {
      products: productsReducer(state.products, setSearch("laptop")),
    };

    expect(selectFilteredProducts(updatedState)).toHaveLength(1);
    expect(selectFilteredProducts(updatedState)[0].title).toBe("Laptop");
  });
});

describe("Async product operations", () => {
  it("fetches products successfully", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            id: 1,
            title: "Test Product",
            price: 100,
            category: "electronics",
            rating: { rate: 4 },
          },
        ],
      })
    );

    const store = configureStore({
      reducer: { products: productsReducer },
    });

    await store.dispatch(fetchProducts());

    expect(store.getState().products.status).toBe("succeeded");
    expect(store.getState().products.ids).toContain(1);
  });

  it("handles product API failures", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error"))
    );

    const store = configureStore({
      reducer: { products: productsReducer },
    });

    await store.dispatch(fetchProducts());

    expect(store.getState().products.status).toBe("failed");
    expect(store.getState().products.error).toBe("Network error");
  });
});