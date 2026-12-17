import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";

const productsAdapter = createEntityAdapter();

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("https://fakestoreapi.com/products");

      if (!response.ok) {
        throw new Error("Unable to fetch products.");
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState({
    status: "idle",
    error: null,
    preferences: {
      category: "all",
      sort: "default",
      search: "",
    },
  }),
  reducers: {
    setCategory: (state, action) => {
      state.preferences.category = action.payload;
    },
    setSearch: (state, action) => {
      state.preferences.search = action.payload;
    },
    setSort: (state, action) => {
      state.preferences.sort = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong.";
      });
  },
});

export const { setCategory, setSearch, setSort } = productsSlice.actions;

export const productSelectors = productsAdapter.getSelectors(
  (state) => state.products
);

export const selectFilteredProducts = createSelector(
  [
    productSelectors.selectAll,
    (state) => state.products.preferences,
  ],
  (products, preferences) => {
    let result = [...products];

    if (preferences.category !== "all") {
      result = result.filter(
        (product) => product.category === preferences.category
      );
    }

    if (preferences.search.trim()) {
      result = result.filter((product) =>
        product.title.toLowerCase().includes(preferences.search.toLowerCase())
      );
    }

    if (preferences.sort === "low") {
      result.sort((a, b) => a.price - b.price);
    }

    if (preferences.sort === "high") {
      result.sort((a, b) => b.price - a.price);
    }

    if (preferences.sort === "rating") {
      result.sort((a, b) => b.rating.rate - a.rating.rate);
    }

    return result;
  }
);

export default productsSlice.reducer;