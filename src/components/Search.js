import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { StyledSearchBar, StyledSearchBarContent } from '../styles/StyledSearchBar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

function Search({ callback }) {
  const [search, setSearch] = useState('');
  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);
  const handleSearch = e => {
    const value = e.target.value;
    clearTimeout(timeout.current);
    setSearch(value);
    timeout.current = setTimeout(() => callback(value), 400);
  };
  return (
    <StyledSearchBar>
      <StyledSearchBarContent>
        <FontAwesomeIcon className="search" icon={faSearch} />
        <input type="text" aria-label="Search movies" placeholder="Search Movie..." onChange={handleSearch} maxLength={200} value={search} />
      </StyledSearchBarContent>
    </StyledSearchBar>
  );
}
Search.propTypes = { callback: PropTypes.func };
export default Search;
