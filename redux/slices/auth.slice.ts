import { AuthUser } from "@/services/client/auth.client";
import { createSlice } from "@reduxjs/toolkit";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isUserNotified: boolean;
}

const initialState: AuthState = {
  user: null,
  isLoading: true,
  isUserNotified: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {

    setUser(state, action) {
      state.user = action.payload;
    },

    setIsUserNotified(state) {
        state.isUserNotified = false;
    },

    clearUser(state) {
      state.user = null;
    },

    setLoading(state, action) {
      state.isLoading = action.payload;
    },
    
  },
});

export const { setUser, clearUser, setLoading, setIsUserNotified } = authSlice.actions;

export default authSlice.reducer;
