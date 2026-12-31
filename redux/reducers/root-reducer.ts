import { combineReducers, UnknownAction } from "@reduxjs/toolkit";
import authSlice from '../slices/auth.slice'
import tripSlice from '../slices/trip.slice'
import itinerarySlice from '../slices/itinerary.slice'
import creditSlice from '../slices/credit.slice'
import sideBarSlice from '../slices/side-bar.slice'

 const appReducer = combineReducers({
    auth : authSlice,
    trip : tripSlice,
    itinerary : itinerarySlice,
    credits: creditSlice,
    sidebar: sideBarSlice,
})

export const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: UnknownAction
) => {
  if (action.type === "auth/logout") {
    state = undefined; // Forces every slice to return its initialState
  }
  return appReducer(state, action);
};