export const initialState = { player: 'all', stage: 'all', page: 1, selectedReel: null }

export function appReducer(state, action) {
  switch (action.type) {
    case 'player':
    case 'stage':
      return { ...state, [action.type]: action.value, page: 1, selectedReel: null }
    case 'page':
      return { ...state, page: action.value, selectedReel: null }
    case 'select':
      return state.selectedReel === action.value ? state : { ...state, selectedReel: action.value }
    default:
      return state
  }
}
