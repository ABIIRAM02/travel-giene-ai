
import { createSlice } from "@reduxjs/toolkit";

interface inineraryState {
  generateItineraryForId: string | null;
}

const initialState: inineraryState = {
  generateItineraryForId: null,
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {

    setGenerateItineraryForId(state, action) {
      state.generateItineraryForId = action.payload;
    },

    clearGenerateItineraryForId(state) {
      state.generateItineraryForId = null;
    }
    
  },
});

export const {
  setGenerateItineraryForId,
  clearGenerateItineraryForId,
} = itinerarySlice.actions;

export default itinerarySlice.reducer;
