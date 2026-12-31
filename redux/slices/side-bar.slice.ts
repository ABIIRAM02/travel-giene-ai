import { createSlice } from "@reduxjs/toolkit";

interface SideBarState {
  selectedTab: string;
}

const initialState: SideBarState = {
  selectedTab: "Dashboard",
};

const sideBarSlice = createSlice({
  name: "sidebar",
  initialState,
  reducers: {
    setSelectedTab(state, action) {
      state.selectedTab = action.payload;
    },
  },
});

export const { setSelectedTab } = sideBarSlice.actions;

export default sideBarSlice.reducer;
