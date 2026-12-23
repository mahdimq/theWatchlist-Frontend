import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { addToWatchlist, removeWatchlist } from '../actions/actions';
import { IMAGE_URL, poster_size } from '../helpers/config';

// Component Imports
import MovieTile from '../components/MovieTile';
import NoPoster from '../images/no_poster.jpg';

// Trailer Imports
import YouTube from 'react-youtube';

// Style Imports
import { StyledMovieInfo } from '../styles/StyledMovieInfo';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faMinus, faPlay } from '@fortawesome/free-solid-svg-icons';
import { makeStyles } from '@material-ui/core/styles';
import Modal from '@material-ui/core/Modal';
import Backdrop from '@material-ui/core/Backdrop';
import Fade from '@material-ui/core/Fade';

const opts = {
	height: '390',
	width: '100%',
	playerVars: {
		autoplay: 1
	}
};

const useStyles = makeStyles(() => ({
	root: { width: '80%', margin: '150px auto' }
}));

function MovieInfo({ movie }) {
	const history = useHistory();
	const dispatch = useDispatch();
	const user = useSelector((state) => state.user);

	const trailerUrl = movie.trailerKey;
	const [busy, setBusy] = useState(false);

	// ====== Material UI Styles ====== //
	const classes = useStyles();
	const [open, setOpen] = useState(false);

	const handleOpen = () => {
		setOpen(true);
	};

	const handleClose = () => {
		setOpen(false);
	};
	// ================================ //

  const saveMovie = async (add) => {
    if (!user.token) { history.push('/login'); return; }
    if (busy) return;
    setBusy(true);
    try {
      const ok = await dispatch(add ? addToWatchlist(user.id, { id: Number(movie.id) }) : removeWatchlist(user.id, movie.id));
      if (ok) history.push('/watchlist');
    } finally { setBusy(false); }
  };
  const handleAddMovie = () => saveMovie(true);
  const handleRemoveMovie = () => saveMovie(false);
  const handleTrailer = () => handleOpen();

	return (
		<StyledMovieInfo backdrop={movie.backdrop_path}>
			<div className='movieinfo-content'>
				<div className='movieinfo-tile'>
					<MovieTile
						image={
							movie.poster_path
								? `${IMAGE_URL}/${poster_size}${movie.poster_path}`
								: NoPoster
						}
						clickable={false}
						movieTitle={movie.title}
					/>
				</div>

				<div className='movieinfo-text'>
					<h1>{movie.title}</h1>
					<h3>
						<em>{movie.tagline}</em>
					</h3>
					<p>{movie.overview}</p>
					<p>
						Genres:{' '}
						{movie.genres.map((g) => (
							<span style={{ color: 'orange' }} key={g.id}>
								{' '}
								{g.name} |{' '}
							</span>
						))}
					</p>

					<div className='rating-director'>
						<div>
							<h3>TMDB RATING</h3>
							<div className='score'>{movie.vote_average}</div>
						</div>

						<div className='director'>
							<h3>DIRECTOR{movie.directors.length > 1 ? 'S' : ''}</h3>
							{movie.directors.map((person) => (
								<p className='director-name' key={person.credit_id}>
									{person.name}
								</p>
							))}
						</div>

						<div className='button-group'>
							<h3>ADD TO WATCHLIST</h3>

							<div className='buttons'>
								<button type="button" aria-label="Add movie to watchlist" disabled={busy} onClick={handleAddMovie} style={{ background: 'none', border: 'none' }}>
									<FontAwesomeIcon
										className='icon'
										style={{ color: 'blue' }}
										icon={faPlus}
									/>
								</button>
								<button type="button" aria-label="Remove movie from watchlist" disabled={busy} onClick={handleRemoveMovie} style={{ background: 'none', border: 'none' }}>
									<FontAwesomeIcon
										className='icon'
										style={{ color: 'red' }}
										icon={faMinus}
									/>
								</button>
							</div>
						</div>

						{trailerUrl ? (
							<div className='button-group'>
								<h3>TRAILER</h3>
								<button type="button" aria-label="Play trailer" onClick={handleTrailer} style={{ background: 'none', border: 'none' }}>
									<FontAwesomeIcon
										className='icon'
										style={{ color: 'green' }}
										icon={faPlay}
									/>
								</button>
							</div>
						) : null}
					</div>
					<Modal
						open={open}
						className={classes.root}
						onClose={handleClose}
						closeAfterTransition
						tabIndex={-1}
						BackdropComponent={Backdrop}
						BackdropProps={{
							timeout: 400
						}}>
						<Fade in={open}>
							<div>{open && trailerUrl && <YouTube videoId={trailerUrl} opts={opts} />}</div>
						</Fade>
					</Modal>
				</div>
			</div>
		</StyledMovieInfo>
	);
}

export default MovieInfo;
