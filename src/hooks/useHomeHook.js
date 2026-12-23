import { useState, useEffect, useRef, useCallback } from 'react';
import WatchlistAPI from '../WatchlistAPI';

const initial = { movies: [], currentPage: 0, totalPages: 0, heroImage: null };

export const useHomeHook = () => {
  const [state, setState] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentRequest = useRef(null);

  const fetchMovies = useCallback(async (query = '', page = 1) => {
    currentRequest.current?.abort();
    const controller = new AbortController();
    currentRequest.current = controller;
    setError('');
    setLoading(true);
    if (page === 1) setState(initial);
    try {
      const result = query
        ? await WatchlistAPI.search(query, page, controller.signal)
        : await WatchlistAPI.getPopular(page, controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(result.results)) throw ['Invalid response from the movie service.'];
      setState(prev => {
        const combined = page === 1 ? result.results : [...prev.movies, ...result.results];
        const movies = Array.from(new Map(combined.map(film => [film.id, film])).values());
        return {
          movies,
          heroImage: query ? null : (prev.heroImage || movies.find(film => film.backdrop_path) || null),
          currentPage: result.page || page,
          totalPages: Math.min(result.total_pages || 0, 500)
        };
      });
    } catch (err) {
      if (!controller.signal.aborted) setError(Array.isArray(err) ? err.join(' ') : 'Unable to load movies. Please try again.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies();
    return () => currentRequest.current?.abort();
  }, [fetchMovies]);

  return [{ state, loading, error }, fetchMovies];
};
