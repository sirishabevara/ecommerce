import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.user) return null; // Guest cart handled in local state
  try {
    const { data } = await api.get('/cart');
    return data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addToCart = createAsyncThunk('cart/addToCart', async ({ productId, quantity, variant }, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.user) {
    toast.success('Added to guest cart!');
    return { guest: true, productId, quantity, variant };
  }
  try {
    const { data } = await api.post('/cart', { productId, quantity, variant });
    toast.success('Added to cart!');
    return data.cart;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to add item');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const updateCartItem = createAsyncThunk('cart/updateCartItem', async ({ itemId, quantity }, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.user) {
    return { guest: true, itemId, quantity };
  }
  try {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data.cart;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to update item');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const removeCartItem = createAsyncThunk('cart/removeCartItem', async (itemId, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.user) {
    return { guest: true, itemId };
  }
  try {
    await api.delete(`/cart/${itemId}`);
    toast.success('Removed from cart');
    const { data } = await api.get('/cart');
    return data.cart;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to remove item');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const applyCoupon = createAsyncThunk('cart/applyCoupon', async (code, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/cart/apply-coupon', { code });
    toast.success('Coupon applied successfully!');
    return data.cart;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to apply coupon');
    return rejectWithValue(err.response?.data?.message);
  }
});

export const removeCoupon = createAsyncThunk('cart/removeCoupon', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/cart/remove-coupon');
    toast.success('Coupon removed');
    return data.cart;
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to remove coupon');
    return rejectWithValue(err.response?.data?.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    couponApplied: null,
    discountAmount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearCart(state) {
      state.items = [];
      state.couponApplied = null;
      state.discountAmount = 0;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCart.pending, s => { s.loading = true; })
      .addCase(fetchCart.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload) {
          s.items = a.payload.items || [];
          s.couponApplied = a.payload.couponApplied || null;
          s.discountAmount = a.payload.discountAmount || 0;
        }
      })
      .addCase(fetchCart.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(addToCart.fulfilled, (s, a) => {
        if (a.payload && !a.payload.guest) {
          s.items = a.payload.items;
        }
      })
      .addCase(updateCartItem.fulfilled, (s, a) => {
        if (a.payload && !a.payload.guest) {
          s.items = a.payload.items;
        }
      })
      .addCase(removeCartItem.fulfilled, (s, a) => {
        if (a.payload && !a.payload.guest) {
          s.items = a.payload.items || [];
        }
      })
      .addCase(applyCoupon.fulfilled, (s, a) => {
        s.couponApplied = a.payload.couponApplied;
        s.discountAmount = a.payload.discountAmount;
      })
      .addCase(removeCoupon.fulfilled, (s, a) => {
        s.couponApplied = null;
        s.discountAmount = 0;
      });
  }
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
