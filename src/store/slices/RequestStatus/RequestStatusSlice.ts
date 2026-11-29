import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { axiosOptima } from 'src/lib/axios';

export interface RequestStatus {
  pk_chr_request_status_id: string;
  chr_status_name: string;
  chr_status_code: string;
  txt_description: string | null;
  int_order: number;
  bln_is_active: boolean;
}

interface RequestStatusState {
  data: RequestStatus[];
  loading: boolean;
  error: string | null;
}

const initialState: RequestStatusState = {
  data: [],
  loading: false,
  error: null,
};

export const fetchRequestStatuses = createAsyncThunk(
  'requestStatuses/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosOptima.get('/request-status');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || 'Failed to fetch request statuses'
      );
    }
  }
);

const requestStatusSlice = createSlice({
  name: 'requestStatuses',
  initialState,
  reducers: {
    clearRequestStatuses: (state) => {
      state.data = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRequestStatuses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRequestStatuses.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchRequestStatuses.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearRequestStatuses } = requestStatusSlice.actions;
export default requestStatusSlice.reducer;
