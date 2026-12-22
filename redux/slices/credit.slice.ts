import { createSlice } from "@reduxjs/toolkit";

interface creditsState {
  stripeSessionId: string;
  isToastShowned: boolean;
}

const initialState: creditsState = {
  stripeSessionId: "",
  isToastShowned: false,
};

const creditsSlice = createSlice({
  name: "credits",
  initialState,
  reducers: {
    setStripeSessionId(state, action) {
      state.stripeSessionId = action.payload;
    },
    setIsToastShowned(state, action) {
      state.isToastShowned = action.payload;
    },
    clearCreditsState(state) {
      state.stripeSessionId = "";
      state.isToastShowned = false;
    },
  },
});

export const {
  setStripeSessionId,
  setIsToastShowned,
  clearCreditsState,
} = creditsSlice.actions;

export default creditsSlice.reducer;
