import { memo } from "react";
import { useAppDispatch } from "../context/appContexts.js";
import { MoonStar } from "lucide-react";
import styles from "./ThemeToggle.module.css";

export default memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  return <button type="button" className={styles.toggle} onClick={() => dispatch({ type: "TOGGLE_THEME" })}>
    <MoonStar aria-hidden="true" size={18} /> Toggle theme
  </button>;
});
