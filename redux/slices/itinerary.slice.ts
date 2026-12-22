
import { createSlice } from "@reduxjs/toolkit";

interface inineraryState {
  generateItineraryForId: string | null;
  isToastDisplayed: boolean;
}

const initialState: inineraryState = {
  generateItineraryForId: null,
  isToastDisplayed: false,
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {

    setGenerateItineraryForId(state, action) {
      state.generateItineraryForId = action.payload;
    },

    setIsToastDisplayed(state, action: { payload: boolean }) {
      state.isToastDisplayed = action.payload;
    },

    clearGenerateItineraryForId(state) {
      state.generateItineraryForId = null;
    }
    
  },
});

export const {
  setGenerateItineraryForId,
  clearGenerateItineraryForId,
  setIsToastDisplayed
} = itinerarySlice.actions;

export default itinerarySlice.reducer;
