import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', creds);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Login failed'); }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', body);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Registration failed'); }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users/me');
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null, vendor: null, loading: false, error: null,
    initialized: false,
  },
  reducers: {
    logout(state) {
      state.user = null; state.vendor = null;
      localStorage.removeItem('accessToken'); localStorage.removeItem('refreshToken');
      toast.success('Logged out successfully');
    },
    setVendor(state, action) { state.vendor = action.payload; },
    setUser(state, action) { state.user = action.payload; },
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending, s => { s.loading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.vendor = a.payload.vendor || null; })
      .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload; toast.error(a.payload); })
      .addCase(register.pending, s => { s.loading = true; s.error = null; })
      .addCase(register.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; })
      .addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.payload; toast.error(a.payload); })
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload.user; s.initialized = true; })
      .addCase(fetchMe.rejected, s => { s.initialized = true; });
  },
});

export const { logout, setVendor, setUser } = authSlice.actions;
export default authSlice.reducer;
