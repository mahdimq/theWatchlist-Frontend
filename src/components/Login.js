import React, { useEffect } from 'react';
import { Formik, Form, Field } from 'formik';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../actions/actions';

// Style Imports
import { StyledFormComp } from '../styles/StyledFormComp';
// import { createStyles, makeStyles } from '@material-ui/core/styles';
import Button from '@material-ui/core/Button';

const Login = () => {
	const history = useHistory();
	const dispatch = useDispatch();
	const user = useSelector((state) => state.user);

	const initialValues = {
		username: '',
		password: ''
	};

	useEffect(() => {
    if (user.token) history.replace('/');
  }, [user.token, history]);

  const handleSubmit = async (data) => {
    if (await dispatch(loginUser({ username: data.username, password: data.password }))) history.replace('/');
  };

	return (
		<StyledFormComp>
			<Formik initialValues={initialValues} onSubmit={handleSubmit}>
				{({ isSubmitting }) => <Form>
					<Field
						className='input-box'
						placeholder='Username'
						name='username'
						type='text'
					/>
					<Field
						className='input-box'
						placeholder='Password'
						name='password'
						type='password'
					/>
					<div className='button-group'>
						<Button
							variant='contained'
							size='large'
							color='secondary'
							className='profile-btn'
							type='submit' disabled={isSubmitting}>
							Login
						</Button>
						<Button
							style={{ marginLeft: '0.8em' }}
							onClick={() => history.push('/signup')}
							variant='contained'
							size='large'
							color='primary'
							className='profile-btn'>
							Signup
						</Button>
					</div>
				</Form>}
			</Formik>
		</StyledFormComp>
	);
};

export default Login;
