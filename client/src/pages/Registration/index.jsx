import React from 'react'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Alert from '@mui/material/Alert'

import styles from './Login.module.scss'
import { useForm } from 'react-hook-form'
import { fetchRegister, selectIsAuth } from '../../redux/slices/auth'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export const Registration = () => {
	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
		watch,
	} = useForm({
		defaultValues: {
			username: '',
			email: '',
			password: '',
			confirm_password: '',
			role: 'user', // По умолчанию обычный пользователь
		},
		mode: 'all',
	})

	const dispatch = useDispatch()
	const isAuth = useSelector(selectIsAuth)
	const password = watch('password')
	const [errorMessage, setErrorMessage] = React.useState('')

	const onSubmit = async params => {
		try {
			setErrorMessage('')
			const data = await dispatch(fetchRegister(params)).unwrap()
			
			// Успешная регистрация
			if (data && 'token' in data) {
				window.localStorage.setItem('token', data.token)
			}
		} catch (err) {
			setErrorMessage('Аккаунт с таким email уже существует')
		}
	}

	if (isAuth) {
		return <Navigate to='/' />
	}

	return (
		<Paper classes={{ root: styles.root }}>
			<Typography classes={{ root: styles.title }} variant='h4'>
				🌟 Регистрация в космосе
			</Typography>
			<form onSubmit={handleSubmit(onSubmit)}>
				<TextField
					error={Boolean(errors.email?.message)}
					helperText={errors.email?.message}
					{...register('email', { 
						required: 'Укажите email',
						pattern: {
							value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
							message: 'Неверный формат email'
						}
					})}
					className={styles.field}
					label='Email'
					type='email'
					fullWidth
				/>
				<TextField
					error={Boolean(errors.username?.message)}
					helperText={errors.username?.message}
					{...register('username', { required: 'Укажите имя пользователя' })}
					className={styles.field}
					label='Имя пользователя'
					fullWidth
				/>
				<TextField
					error={Boolean(errors.password?.message)}
					helperText={errors.password?.message}
					{...register('password', { 
						required: 'Укажите пароль',
						minLength: {
							value: 6,
							message: 'Пароль должен содержать минимум 6 символов'
						}
					})}
					className={styles.field}
					label='Пароль'
					type='password'
					fullWidth
				/>
				<TextField
					error={Boolean(errors.confirm_password?.message)}
					helperText={errors.confirm_password?.message}
					{...register('confirm_password', { 
						required: 'Подтвердите пароль',
						validate: value => value === password || 'Пароли не совпадают'
					})}
					className={styles.field}
					label='Подтвердите пароль'
					type='password'
					fullWidth
				/>
				{/* Скрытое поле для роли */}
				<input type="hidden" {...register('role')} value="user" />
				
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
					Зарегистрироваться
				</Button>
			</form>
		</Paper>
	)
}
