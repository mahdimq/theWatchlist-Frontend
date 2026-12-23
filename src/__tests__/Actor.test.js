import React from 'react';
import { render, screen } from '@testing-library/react';
import Actor from '../components/Actor';
it('renders actor name and character and falls back to a poster image', () => {
  render(<Actor actor={{name:'Test actor',character:'Test character',profile_path:null}}/>);
  expect(screen.getByText('Test actor')).toBeInTheDocument();
  expect(screen.getByText('Test character')).toBeInTheDocument();
  expect(screen.getByRole('img',{name:'Test actor'})).toBeInTheDocument();
});
