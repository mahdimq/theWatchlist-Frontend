import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Style Imports
import { StyledMovieTile } from '../styles/StyledMovieTile';

function MovieTile({ image, movieId, clickable, movieTitle }) {
	return (
		<StyledMovieTile>
			{clickable ? (
				<Link to={`/${movieId}`}>
					<img className='clickable' src={image} alt={movieTitle || 'Movie poster'} />
				</Link>
			) : (
				<img src={image} alt={movieTitle || 'Movie poster'} />
			)}
		</StyledMovieTile>
	);
}

MovieTile.propTypes = {
	image: PropTypes.string,
	movieId: PropTypes.number,
	clickable: PropTypes.bool
};
export default MovieTile;
