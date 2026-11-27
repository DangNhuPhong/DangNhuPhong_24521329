import { memo } from "react";
import { useAppDispatch } from "../context/appContexts.js";

export default memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  return <button type="button" onClick={() => dispatch({ type: "TOGGLE_THEME" })}>
    Toggle theme
  </button>;
});
