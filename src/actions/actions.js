import {
  LOGIN_USER, REGISTER_USER, LOGOUT_USER, UPDATE_USER, FETCH_USER,
  GET_USER_INFO, ADD_WATCHLIST, REMOVE_WATCHLIST, LOAD_WATCHLIST,
  ADD_ALERT, REMOVE_ALERTS, GET_MOVIE
} from './actionTypes';
import WatchlistAPI from '../WatchlistAPI';

export const addAlert = (message, type = 'warning') => ({ type: ADD_ALERT, payload: { message, type } });
export const removeAlerts = () => ({ type: REMOVE_ALERTS });
export const logout = () => ({ type: LOGOUT_USER });
export const getUserData = (token, username, id) => ({ type: FETCH_USER, payload: { token, username, id } });

function fail(dispatch, errors, authenticated = false) {
  if (authenticated && errors.status === 401) {
    localStorage.removeItem('user-token');
    dispatch(logout());
  }
  const messages = Array.isArray(errors) ? errors : ['Something went wrong. Please try again.'];
  messages.forEach(message => dispatch(addAlert(message, 'error')));
  return false;
}

export const loginUser = data => async dispatch => {
  try {
    const user = await WatchlistAPI.login(data);
    localStorage.setItem('user-token', user.token);
    dispatch({ type: LOGIN_USER, payload: user });
    dispatch(addAlert(`Welcome back ${user.username}`, 'success'));
    return true;
  } catch (err) { return fail(dispatch, err); }
};
export const registerUser = data => async dispatch => {
  try {
    const user = await WatchlistAPI.register(data);
    localStorage.setItem('user-token', user.token);
    dispatch({ type: REGISTER_USER, payload: user });
    dispatch(addAlert(`Registration successful! Welcome ${user.username}!`, 'success'));
    return true;
  } catch (err) { return fail(dispatch, err); }
};
export const getUserInfo = id => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    const user = await WatchlistAPI.getUser(id);
    if (!current()) return false;
    dispatch({ type: GET_USER_INFO, payload: user });
    return user;
  } catch (err) { return current() ? fail(dispatch, err, true) : false; }
};
export const updateUser = (id, data) => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    const user = await WatchlistAPI.updateUser(id, data);
    if (!current()) return false;
    dispatch({ type: UPDATE_USER, payload: user });
    dispatch(addAlert('User information updated!', 'success'));
    return true;
  } catch (err) {
    if (!current()) return false;
    // A wrong confirmation password is not necessarily an expired token.
    if (err.status === 401 && err.includes('Invalid Credentials')) return fail(dispatch, err);
    return fail(dispatch, err, true);
  }
};
export const removeUser = (id, token) => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    await WatchlistAPI.deleteUser(id, token);
    if (!current()) return false;
    localStorage.removeItem('user-token');
    dispatch(logout());
    dispatch(addAlert('User has been deleted', 'info'));
    return true;
  } catch (err) { return current() ? fail(dispatch, err, true) : false; }
};
export const logoutUser = () => dispatch => {
  localStorage.removeItem('user-token');
  dispatch(logout());
  dispatch(addAlert('User logged out', 'warning'));
};

export const addToWatchlist = (id, data) => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    const res = await WatchlistAPI.addWatchlist(id, data);
    if (!current()) return false;
    dispatch({ type: ADD_WATCHLIST, payload: res.movie });
    dispatch(addAlert('Movie added to watchlist', 'success'));
    return true;
  } catch (err) { return current() ? fail(dispatch, err, true) : false; }
};
export const loadWatchlist = id => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    const list = await WatchlistAPI.getWatchlist(id);
    if (!current()) return false;
    if (!Array.isArray(list)) throw ['Invalid watchlist response.'];
    dispatch({ type: LOAD_WATCHLIST, payload: list });
    return true;
  } catch (err) { return current() ? fail(dispatch, err, true) : false; }
};
export const removeWatchlist = (userId, movieId) => async (dispatch, getState) => {
  const session = getState().user.token;
  const current = () => session && getState().user.token === session;
  if (!current()) return false;
  try {
    await WatchlistAPI.deleteWatchlist(userId, movieId);
    if (!current()) return false;
    dispatch({ type: REMOVE_WATCHLIST, payload: movieId });
    dispatch(addAlert('Movie removed from watchlist', 'info'));
    return true;
  } catch (err) { return current() ? fail(dispatch, err, true) : false; }
};
// Legacy development-only view: no shared catalogue administration endpoint.
export const getAllFilms = () => dispatch => dispatch({ type: GET_MOVIE, payload: [] });
