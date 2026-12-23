import React from 'react';
import { useParams } from 'react-router-dom';
import { useMovieHook } from './hooks/useMovieHook';
import Navigation from './components/Navigation';
import MovieInfoBar from './components/MovieInfoBar';
import MovieInfo from './components/MovieInfo';
import Grid from './components/Grid';
import Spinner from './components/Spinner';
import Actor from './components/Actor';
import LoadMore from './components/LoadMore';

function Movie() {
  const { movieId } = useParams();
  const [movie, loading, error, retry] = useMovieHook(movieId);
  if (error) return (
    <div role="alert" style={{ color: '#c20a0a', margin: '1.2em auto', textAlign: 'center' }}>
      <h2>{error}</h2><LoadMore text="Try Again" callback={retry} />
    </div>
  );
  if (loading || !movie) return <><Spinner /><p role="status" style={{textAlign:'center'}}>Loading movie… the server may be waking up.</p></>;
  return (
    <div>
      <Navigation movie={movie.original_title} />
      <MovieInfo movie={movie} key={movie.id} />
      <MovieInfoBar time={movie.runtime} released={movie.release_date} revenue={movie.revenue} />
      {movie.actors.length > 0 && <Grid header="Actors">{movie.actors.map(actor => <Actor key={actor.credit_id} actor={actor} />)}</Grid>}
    </div>
  );
}
export default Movie;
