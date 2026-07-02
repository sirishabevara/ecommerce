import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/notifications');
    return data.notifications;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch notifications');
  }
});

export const markAsRead = createAsyncThunk('notifications/markRead', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/notifications/${id}/read`);
    return { id, notification: data.notification };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to mark as read');
  }
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    list: [],
    unreadCount: 0,
    loading: false,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchNotifications.pending, s => { s.loading = true; })
      .addCase(fetchNotifications.fulfilled, (s, a) => {
        s.loading = false;
        s.list = a.payload;
        s.unreadCount = a.payload.filter(n => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, s => { s.loading = false; })
      .addCase(markAsRead.fulfilled, (s, a) => {
        const item = s.list.find(n => n._id === a.payload.id);
        if (item) {
          item.isRead = true;
          s.unreadCount = Math.max(0, s.unreadCount - 1);
        }
      });
  }
});

export default notificationSlice.reducer;
