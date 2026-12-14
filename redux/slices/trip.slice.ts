import { tripSelect } from "@/utils/types";
import { createSlice } from "@reduxjs/toolkit";

interface tripsState {
  tripsData: tripSelect[] | [];
}

const initialState: tripsState = {
  tripsData: [],
};

const tripSlice = createSlice({
  name: "trips",
  initialState,
  reducers: {

    setTripsData(state, action) {
      state.tripsData = action.payload;
    },

    clearTripsData(state) {
      state.tripsData = [];
    }
    
  },
});

export const { setTripsData, clearTripsData } = tripSlice.actions;

export default tripSlice.reducer;
