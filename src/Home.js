import React, { useState } from 'react';
import Grid from './components/Grid';
import HeroImage from './components/HeroImage';
import LoadMore from './components/LoadMore';
import MovieTile from './components/MovieTile';
import Search from './components/Search';
import Spinner from './components/Spinner';
import { poster_size, backdrop_size, IMAGE_URL } from './helpers/config';
import { useHomeHook } from './hooks/useHomeHook';
import NoPoster from './images/no_poster.jpg';

const statusStyle = { color: '#c20a0a', margin: '1.2em auto', textAlign: 'center' };

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [{ state: { movies, currentPage, totalPages, heroImage }, loading, error }, fetchMovies] = useHomeHook();
  const searchMovies = query => {
    const trimmed = query.trim();
    setSearchQuery(trimmed);
    fetchMovies(trimmed, 1);
  };
  const loadMore = () => fetchMovies(searchQuery, currentPage + 1);

  return (
    <>
      {!searchQuery && heroImage && (
        <HeroImage image={`${IMAGE_URL}/${backdrop_size}${heroImage.backdrop_path}`}
          title={heroImage.original_title} text={heroImage.overview} />
      )}
      <Search callback={searchMovies} />
      {movies.length > 0 && (
        <Grid header={searchQuery ? 'Search Results' : 'Popular Movies'}>
          {movies.map(film => (
            <div key={film.id}>
              <MovieTile clickable={true} image={film.poster_path ? `${IMAGE_URL}/${poster_size}${film.poster_path}` : NoPoster}
                movieId={film.id} movieTitle={film.original_title} />
              <p className="movietile-title">{film.title}</p>
            </div>
          ))}
        </Grid>
      )}
      {loading && <><Spinner /><p role="status" style={{textAlign:'center'}}>Loading movies… the server may be waking up.</p></>}
      {error && <div style={statusStyle} role="alert"><p>{error}</p><LoadMore text="Try Again" callback={() => fetchMovies(searchQuery, movies.length ? currentPage + 1 : 1)} /></div>}
      {!loading && !error && !movies.length && <h2 style={statusStyle}>No movies found.</h2>}
      {currentPage < totalPages && !loading && !error && <LoadMore text="Load More" callback={loadMore} />}
    </>
  );
};

export default Home;
