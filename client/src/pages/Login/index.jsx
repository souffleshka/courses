import React from 'react'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Alert from '@mui/material/Alert'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAuth, selectIsAuth } from '../../redux/slices/auth'
import { Navigate } from 'react-router-dom'

import styles from './Login.module.scss'

export const Login = () => {
	const dispatch = useDispatch()
	const isAuth = useSelector(selectIsAuth)
	const [errorMessage, setErrorMessage] = React.useState('')

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isValid },
	} = useForm({
		defaultValues: {
			email: '',
			password: '',
		},
		mode: 'all',
	})

	const onSubmit = async values => {
		try {
			setErrorMessage('')
			const data = await dispatch(fetchAuth(values)).unwrap()
			
			// Успешный вход
			if (data && 'token' in data) {
				window.localStorage.setItem('token', data.token)
			}
		} catch (err) {
			setErrorMessage('Неправильный email или пароль')
		}
	}

	if (isAuth) {
		return <Navigate to='/' />
	}

	return (
		<Paper classes={{ root: styles.root }}>
			<Typography classes={{ root: styles.title }} variant='h4'>
				🚀 Вход в космос
			</Typography>
			<form onSubmit={handleSubmit(onSubmit)}>
				<TextField
					className={styles.field}
					label='Email'
					type='email'
					error={Boolean(errors.email?.message)}
					helperText={errors.email?.message}
					{...register('email', { 
						required: 'Укажите email',
						pattern: {
							value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
							message: 'Введите корректный email'
						}
					})}
					fullWidth
				/>
				<TextField
					className={styles.field}
					label='Пароль'
					type='password'
					error={Boolean(errors.password?.message)}
					helperText={errors.password?.message}
					{...register('password', { required: 'Укажите пароль' })}
					fullWidth
				/>

				{errorMessage && (
					<Alert severity="error" sx={{ mb: 2 }}>
						{errorMessage}
					</Alert>
				)}

				<Button
					disabled={!isValid}
					type='submit'
					size='large'
					variant='contained'
					fullWidth
				>
					Войти
				</Button>
			</form>
		</Paper>
	)
}
