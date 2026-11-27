export const initialState = {
  theme: "dark", activeTab: "evidence", filterTag: "", currentPage: 1, pageSize: 6,
};

export function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "SET_TAB":
      return { ...state, activeTab: action.tab };
    case "SET_FILTER":
      return { ...state, filterTag: action.tag, currentPage: 1 };
    case "SET_PAGE":
      return { ...state, currentPage: Math.max(1, action.page) };
    default:
      return state;
  }
}
