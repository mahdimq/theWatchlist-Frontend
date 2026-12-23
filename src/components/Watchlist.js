import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadWatchlist } from '../actions/actions';
import { useHistory } from 'react-router-dom';
import { IMAGE_URL, poster_size } from '../helpers/config';
import Grid from './Grid';
import MovieTile from './MovieTile';
import NoPoster from '../images/no_poster.jpg';
import Spinner from './Spinner';
import LoadMore from './LoadMore';

function Watchlist() {
  const history = useHistory();
  const dispatch = useDispatch();
  const user = useSelector(state => state.user);
  const { watchlist } = useSelector(state => state.watchlist);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    if (!user.token) { history.replace('/login'); return; }
    setStatus('loading');
    Promise.resolve(dispatch(loadWatchlist(user.id))).then(ok => {
      if (active) setStatus(ok ? 'ready' : 'error');
    });
    return () => { active = false; };
  }, [dispatch, user.id, user.token, history, retry]);
  if (status === 'loading') return <Spinner />;
  if (status === 'error') return <div role="alert" style={{textAlign:'center'}}><p>Unable to load your watchlist.</p><LoadMore text="Try Again" callback={() => setRetry(n=>n+1)}/></div>;

  return watchlist.length
    ? <Grid header="Watch List">{watchlist.map(film => <div key={film.id}>
      <MovieTile clickable={true} image={film.poster_path ? `${IMAGE_URL}/${poster_size}${film.poster_path}` : NoPoster} movieId={film.id} movieTitle={film.original_title} />
      <p className="movietile-title">{film.original_title}</p></div>)}</Grid>
    : <h1 style={{color:'#c20a0a',margin:'1em auto',textAlign:'center'}}>WATCHLIST IS EMPTY</h1>;
}
export default Watchlist;
