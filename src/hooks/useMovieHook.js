import { useState, useEffect } from 'react';
import WatchlistAPI from '../WatchlistAPI';

export const useMovieHook = movieId => {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setMovie(null);
    setLoading(true);
    setError('');
    async function fetchMovie() {
      try {
        if (!/^\d+$/.test(String(movieId))) throw ['Movie not found.'];
        const result = await WatchlistAPI.getById(movieId, controller.signal);
        if (controller.signal.aborted) return;
        if (!result || !result.id) throw ['Movie not found.'];
        const credits = result.credits || await WatchlistAPI.getMovieCredits(movieId, controller.signal);
        if (controller.signal.aborted) return;
        const videos = result.videos?.results || [];
        const trailers = videos.filter(video => video.site === 'YouTube' && video.type === 'Trailer' && /^[\w-]{11}$/.test(video.key));
        const trailer = trailers.find(video => video.official) || trailers[0];
        setMovie({ ...result, genres: result.genres || [], actors: credits.cast || [],
          directors: (credits.crew || []).filter(person => person.job === 'Director'), trailerKey: trailer?.key || '' });
      } catch (err) {
        if (!controller.signal.aborted) setError(Array.isArray(err) ? err.join(' ') : 'Unable to load this movie.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    fetchMovie();
    return () => controller.abort();
  }, [movieId, retry]);
  return [movie, loading, error, () => setRetry(value => value + 1)];
};
