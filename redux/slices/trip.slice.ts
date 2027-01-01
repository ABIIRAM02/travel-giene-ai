import { tripSelect } from "@/utils/types";
import { createSlice } from "@reduxjs/toolkit";

interface tripsState {
  tripsData: tripSelect[] | [];
  totalTrips: number
}

const initialState: tripsState = {
  tripsData: [],
  totalTrips: 0
};

const tripSlice = createSlice({
  name: "trips",
  initialState,
  reducers: {

    setTotalTrips(state, action) {
      state.totalTrips = action.payload;
    },

    setTripsData(state, action) {
      state.tripsData = action.payload;
    },

    clearTripsData(state) {
      state.tripsData = [];
    }
    
  },
});

export const { setTripsData, clearTripsData, setTotalTrips } = tripSlice.actions;

export default tripSlice.reducer;
