import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface CounterState { value: number; history: string[]; }

const initialState: CounterState = { value: 0, history: [] };

export const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    increment: (state) => {
      state.value += 1;
      state.history.push(`INCREMENT → ${state.value}`);
    },
    decrement: (state) => {
      state.value -= 1;
      state.history.push(`DECREMENT → ${state.value}`);
    },
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload;
      state.history.push(`INCREMENT_BY(${action.payload}) → ${state.value}`);
    },
    reset: (state) => {
      state.value = 0;
      state.history.push(`RESET → 0`);
    },
  },
});

export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions;
export type RootState = { counter: CounterState };
