import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { object, string } from 'yup';
import { registerUser } from '../actions/actions';

// Import Styles
import { StyledFormComp } from '../styles/StyledFormComp';
import Button from '@material-ui/core/Button';

const initialValues = {
	username: '',
	password: '',
	firstname: '',
	lastname: '',
	email: ''
};

const validationSchema = object().shape({
	username: string().trim().required().min(2).max(55),
	password: string().required().min(8).max(72),
	firstname: string().trim().required().max(55),
	lastname: string().trim().required().max(55),
	email: string().email().required()
});

const Registration = () => {
	const history = useHistory();
	const dispatch = useDispatch();
	const user = useSelector((state) => state.user);

	useEffect(() => {
    if (user.token) history.replace('/watchlist');
  }, [user.token, history]);
  const handleSubmit = async data => {
    if (await dispatch(registerUser(data))) history.replace('/watchlist');
  };

	return (
		<StyledFormComp>
			<Formik
				initialValues={initialValues}
				validationSchema={validationSchema}
				onSubmit={handleSubmit}>
				{({ isSubmitting }) => <Form>
					<Field
						className='input-box'
						placeholder='Username'
						name='username'
						type='text'
					/>
					<ErrorMessage name='username' />

					<Field
						className='input-box'
						placeholder='Password'
						name='password'
						type='password'
					/>
					<ErrorMessage name='password' />

					<Field
						className='input-box'
						placeholder='First Name'
						name='firstname'
						type='text'
					/>
					<Field
						className='input-box'
						placeholder='Last Name'
						name='lastname'
						type='text'
					/>
					<ErrorMessage name='firstname' />
					<ErrorMessage name='lastname' />

					<Field className='input-box' placeholder='Email' name='email' type='email' />
					<ErrorMessage name='email' />

					<div className='button-group'>
						<Button
							variant='contained'
							size='large'
							color='secondary'
							className='profile-btn'
							type='submit' disabled={isSubmitting}>
							Signup
						</Button>
						<Button
							onClick={() => history.push('/login')}
							variant='contained'
							size='large'
							color='primary'
							className='profile-btn'
							style={{ marginLeft: '0.8em' }}>
							Login
						</Button>
					</div>
				</Form>}
			</Formik>
		</StyledFormComp>
	);
};

export default Registration;
