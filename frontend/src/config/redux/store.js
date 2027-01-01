import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./reducer/authReducer/page";
import postReducer from "./reducer/postReducer/page";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    post: postReducer,
  },
});
