import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { getUserData, logout } from './actions/actions';
import Alerts from './components/Alerts';
import Routes from './components/Routes';
import Header from './components/Header';
import Spinner from './components/Spinner';
import { GlobalStyle } from './styles/GlobalStyles';

function App() {
  const dispatch = useDispatch();
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem('user-token');
    if (!token) { setRestored(true); return; }
    try {
      const { username, id, exp } = jwtDecode(token);
      if (!Number.isInteger(id) || !username || !exp || exp * 1000 <= Date.now()) throw new Error('Expired session');
      // Claims are for display only. The backend verifies authorization.
      dispatch(getUserData(token, username, id));
    } catch {
      localStorage.removeItem('user-token');
      dispatch(logout());
    } finally { setRestored(true); }
  }, [dispatch]);
  if (!restored) return <Spinner />;
  return <div><Header /><Alerts /><Routes /><GlobalStyle /></div>;
}
export default App;
