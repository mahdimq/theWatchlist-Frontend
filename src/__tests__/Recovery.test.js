import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { vi } from 'vitest';
import rootReducer from '../reducers/rootReducer';
import WatchlistAPI, { apiErrors } from '../WatchlistAPI';
import Home from '../Home';
import Movie from '../Movie';
import Login from '../components/Login';
import { getUserData, addToWatchlist, removeWatchlist, loadWatchlist } from '../actions/actions';

const sample = (id, title) => ({ id, title, original_title:title, overview:'Plot',poster_path:null });
const mount = (child, path = '/', store = createStore(rootReducer, applyMiddleware(thunk))) =>
  render(<Provider store={store}><MemoryRouter initialEntries={[path]}>{child}</MemoryRouter></Provider>);

test('home loads movies and appends next page without duplicates', async () => {
  WatchlistAPI.getPopular.mockResolvedValueOnce({results:[sample(1,'First')],page:1,total_pages:2})
    .mockResolvedValueOnce({results:[sample(1,'First'),sample(2,'Second')],page:2,total_pages:2});
  mount(<Home />);
  await screen.findByText('First');
  fireEvent.click(screen.getByRole('button',{name:'Load More'}));
  await screen.findByText('Second');
  expect(screen.getAllByText('First')).toHaveLength(1);
  expect(WatchlistAPI.getPopular.mock.calls[1][0]).toBe(2);
});

test('late search response cannot replace newer search results', async () => {
  let resolveOld;
  WatchlistAPI.getPopular.mockResolvedValue({results:[sample(1,'Initial')],page:1,total_pages:1});
  vi.spyOn(WatchlistAPI,'search').mockImplementation(query => query === 'old'
    ? new Promise(resolve => { resolveOld = resolve; })
    : Promise.resolve({results:[sample(2,'Newest')],page:1,total_pages:1}));
  mount(<Home />);
  await screen.findByText('Initial');
  const input = screen.getByRole('textbox',{name:'Search movies'});
  fireEvent.change(input,{target:{value:'old'}});
  await waitFor(()=>expect(resolveOld).toBeTypeOf('function'));
  fireEvent.change(input,{target:{value:'new & /'}});
  await screen.findByText('Newest');
  await act(async()=>resolveOld({results:[sample(3,'Stale')],page:1,total_pages:1}));
  expect(screen.queryByText('Stale')).not.toBeInTheDocument();
  expect(WatchlistAPI.search.mock.calls[1][0]).toBe('new & /');
});

test('movie service failure shows useful error and retry works', async () => {
  WatchlistAPI.getPopular.mockRejectedValueOnce(['Temporarily unavailable'])
    .mockResolvedValueOnce({results:[sample(1,'Recovered')],page:1,total_pages:1});
  mount(<Home />);
  await screen.findByText('Temporarily unavailable');
  fireEvent.click(screen.getByRole('button',{name:'Try Again'}));
  await screen.findByText('Recovered');
});

test('movie detail renders TMDB rating and official trailer control', async () => {
  vi.spyOn(WatchlistAPI,'getById').mockResolvedValue({...sample(111,'Test film'),
    runtime:90, release_date:'2020-01-01',vote_average:7.5,genres:[],
    credits:{cast:[],crew:[]},videos:{results:[{site:'YouTube',type:'Trailer',official:true,key:'abcdefghijk'}]}});
  mount(<Route path="/:movieId"><Movie/></Route>, '/111');
  await screen.findByText('TMDB RATING');
  expect(screen.getByRole('button',{name:'Play trailer'})).toBeInTheDocument();
});

test('failed login stays on login screen and shows error in Redux', async () => {
  vi.spyOn(WatchlistAPI,'login').mockRejectedValue(['Invalid Credentials']);
  const store=createStore(rootReducer,applyMiddleware(thunk));
  mount(<Route path="/login"><Login/></Route>, '/login', store);
  fireEvent.change(screen.getByPlaceholderText('Username'),{target:{value:'tester'}});
  fireEvent.change(screen.getByPlaceholderText('Password'),{target:{value:'badpassword'}});
  fireEvent.click(screen.getByRole('button',{name:'Login'}));
  await waitFor(()=>expect(store.getState().alerts[0]?.message).toBe('Invalid Credentials'));
  expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  expect(localStorage.getItem('user-token')).toBeNull();
});
test('watchlist actions preserve entries and only report success after API completion', async () => {
  const store=createStore(rootReducer,applyMiddleware(thunk));
  store.dispatch(getUserData('token','tester',123));
  vi.spyOn(WatchlistAPI,'getWatchlist').mockResolvedValue([sample(1,'First')]);
  vi.spyOn(WatchlistAPI,'addWatchlist').mockResolvedValue({movie:sample(2,'Second')});
  vi.spyOn(WatchlistAPI,'deleteWatchlist').mockRejectedValueOnce(['Service temporarily unavailable']).mockResolvedValueOnce({});
  expect(await store.dispatch(loadWatchlist(123))).toBe(true);
  expect(await store.dispatch(addToWatchlist(123,{id:2}))).toBe(true);
  expect(store.getState().watchlist.watchlist).toHaveLength(2);
  expect(await store.dispatch(removeWatchlist(123,'2'))).toBe(false);
  expect(store.getState().watchlist.watchlist).toHaveLength(2);
  expect(await store.dispatch(removeWatchlist(123,'2'))).toBe(true);
  expect(store.getState().watchlist.watchlist).toEqual([sample(1,'First')]);
});
test('API errors normalize HTML and network failures without throwing a secondary error', () => {
  expect(apiErrors({response:{status:404,data:'<html>not found</html>'}})[0]).toMatch(/request could not be completed/);
  expect(apiErrors(new Error('network down'))[0]).toMatch(/temporarily unavailable/);
  expect(apiErrors({response:{status:401,data:{error:{message:'Invalid Credentials'}}}}).status).toBe(401);
});
