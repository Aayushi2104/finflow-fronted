import { createSlice } from '@reduxjs/toolkit';

const stored = localStorage.getItem('finflow-auth');
const initialState = {
  user: stored ? JSON.parse(stored) : null,
  // user shape: { token, email, fullName, role }
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      localStorage.setItem('finflow-auth', JSON.stringify(action.payload));
    },
    clearUser(state) {
      state.user = null;
      localStorage.removeItem('finflow-auth');
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.user !== null;
export const selectRole = (state) => state.auth.user?.role ?? null;
export const selectToken = (state) => state.auth.user?.token ?? null;
