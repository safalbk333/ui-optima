import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { axiosOptima } from 'src/lib/axios';

export interface Priority {
  pk_chr_priority_id: string;
  chr_priority_name: string;
  chr_priority_code: string;
  txt_description: string | null;
  int_level: number;
  bln_is_active: boolean;
}

interface PriorityState {
  data: Priority[];
  loading: boolean;
  error: string | null;
}

const initialState: PriorityState = {
  data: [],
  loading: false,
  error: null,
};

export const fetchPriorities = createAsyncThunk(
  'priorities/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosOptima.get('/priority');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || 'Failed to fetch priorities'
      );
    }
  }
);

const prioritySlice = createSlice({
  name: 'priorities',
  initialState,
  reducers: {
    clearPriorities: (state) => {
      state.data = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPriorities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPriorities.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchPriorities.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPriorities } = prioritySlice.actions;
export default prioritySlice.reducer;
