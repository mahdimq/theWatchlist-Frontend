import { ADD_WATCHLIST, LOAD_WATCHLIST, REMOVE_WATCHLIST, LOGOUT_USER, LOGIN_USER, REGISTER_USER } from '../actions/actionTypes';

const INITIAL_STATE = { watchlist: [] };
const watchlistReducer = (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case ADD_WATCHLIST:
      return { watchlist: [action.payload, ...state.watchlist.filter(movie => Number(movie.id) !== Number(action.payload.id))] };
    case REMOVE_WATCHLIST:
      return { watchlist: state.watchlist.filter(movie => Number(movie.id) !== Number(action.payload)) };
    case LOAD_WATCHLIST:
      return { watchlist: action.payload };
    case LOGOUT_USER:
    case LOGIN_USER:
    case REGISTER_USER:
      return INITIAL_STATE;
    default:
      return state;
  }
};
export default watchlistReducer;
