import React from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import { 
	Container, 
	Typography, 
	Button, 
	TextField, 
	Paper,
	Alert,
	Box
} from '@mui/material'
import { 
	fetchCreateCourse,
	selectIsAuth
} from '../../redux/slices/auth'
import { ImageUpload } from '../../components/ImageUpload'

export const CreateCourse = () => {
	const isAuth = useSelector(selectIsAuth)
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const [errorMessage, setErrorMessage] = React.useState('')
	const [imageUrl, setImageUrl] = React.useState('')


	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm({
		defaultValues: {
			title: '',
			description: '',
			price: '',
			datetime: '',
			end_datetime: '',
		},
		mode: 'onChange',
	})

	const onSubmit = async (values) => {
		try {
			setErrorMessage('')
			
			// Преобразуем цену в число
			const courseData = {
				...values,
				price: parseInt(values.price),
				datetime: new Date(values.datetime).toISOString(),
				end_datetime: new Date(values.end_datetime).toISOString(),
				image_url: imageUrl
			}
			
			await dispatch(fetchCreateCourse(courseData)).unwrap()
			navigate('/my-courses')
		} catch (err) {
			console.warn(err)
			setErrorMessage(err.response?.data?.detail || 'Ошибка при создании курса')
		}
	}

	if (!isAuth) {
		return <Navigate to="/login" />
	}

	// Устанавливаем минимальную дату на текущее время
	const now = new Date()
	const minDateTime = now.toISOString().slice(0, 16)

	return (
		<Container maxWidth="md">
			<Box sx={{ mb: 4 }}>
				<div style={{ 
					textAlign: 'center', 
					marginBottom: '40px',
					padding: '40px 20px',
					background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 204, 255, 0.1) 100%)',
					borderRadius: '24px',
					border: '1px solid rgba(0, 255, 136, 0.2)',
					backdropFilter: 'blur(20px)'
				}}>
					<Typography 
						variant="h4" 
						component="h1" 
						sx={{
							fontWeight: 800,
							background: 'linear-gradient(45deg, #00ff88, #00ccff)',
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
							backgroundClip: 'text',
							fontSize: '42px',
							mb: 2
						}}
					>
						🌟 Создание нового курса
					</Typography>
					<Typography 
						variant="body1" 
						sx={{ 
							color: '#b0b0b0',
							fontSize: '18px',
							fontWeight: '500'
						}}
					>
						Заполните форму и запустите свою образовательную программу в космос знаний
					</Typography>
				</div>
			</Box>

			<Paper sx={{ 
				p: 4,
				background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%)',
				backdropFilter: 'blur(20px)',
				border: '1px solid rgba(0, 255, 136, 0.3)',
				borderRadius: '24px',
				boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)'
			}}>
				<form onSubmit={handleSubmit(onSubmit)}>
					<TextField
						label="Название курса"
						error={Boolean(errors.title?.message)}
						helperText={errors.title?.message}
						{...register('title', { 
							required: 'Укажите название курса',
							minLength: {
								value: 3,
								message: 'Название должно содержать минимум 3 символа'
							}
						})}
						fullWidth
						sx={{ mb: 2 }}
					/>

					<TextField
						label="Описание курса"
						multiline
						rows={4}
						error={Boolean(errors.description?.message)}
						helperText={errors.description?.message}
						{...register('description', { 
							required: 'Укажите описание курса',
							minLength: {
								value: 10,
								message: 'Описание должно содержать минимум 10 символов'
							}
						})}
						fullWidth
						sx={{ mb: 2 }}
					/>

					<TextField
						label="Цена курса (₽)"
						type="number"
						error={Boolean(errors.price?.message)}
						helperText={errors.price?.message}
						{...register('price', { 
							required: 'Укажите цену курса',
							min: {
								value: 1,
								message: 'Цена должна быть больше 0'
							}
						})}
						fullWidth
						sx={{ mb: 2 }}
					/>

					<TextField
						label="🚀 Дата и время начала"
						type="datetime-local"
						error={Boolean(errors.datetime?.message)}
						helperText={errors.datetime?.message}
						{...register('datetime', { 
							required: 'Укажите дату и время начала',
							validate: (value) => {
								const selectedDate = new Date(value)
								const now = new Date()
								if (selectedDate < now) {
									return 'Дата и время не могут быть в прошлом'
								}
								return true
							}
						})}
						inputProps={{ min: minDateTime }}
						fullWidth
						sx={{ 
							mb: 2,
							'& .MuiOutlinedInput-root': {
								borderRadius: '12px',
								background: 'rgba(255, 255, 255, 0.05)',
								border: '1px solid rgba(255, 255, 255, 0.1)',
								transition: 'all 0.3s ease',
								'&:hover': {
									borderColor: 'rgba(0, 255, 136, 0.5)',
								},
								'&.Mui-focused': {
									borderColor: '#00ff88',
									boxShadow: '0 0 0 2px rgba(0, 255, 136, 0.2)',
								},
							},
							'& .MuiInputLabel-root': {
								color: '#b0b0b0',
								'&.Mui-focused': {
									color: '#00ff88',
								},
							},
							'& .MuiOutlinedInput-input': {
								color: '#ffffff',
							},
						}}
						InputLabelProps={{
							shrink: true
						}}
					/>

					<TextField
						label="🏁 Дата и время окончания"
						type="datetime-local"
						error={Boolean(errors.end_datetime?.message)}
						helperText={errors.end_datetime?.message}
						{...register('end_datetime', { 
							required: 'Укажите дату и время окончания',
							validate: (value) => {
								const selectedDate = new Date(value)
								const now = new Date()
								if (selectedDate < now) {
									return 'Дата и время не могут быть в прошлом'
								}
								return true
							}
						})}
						inputProps={{ min: minDateTime }}
						fullWidth
						sx={{ 
							mb: 2,
							'& .MuiOutlinedInput-root': {
								borderRadius: '12px',
								background: 'rgba(255, 255, 255, 0.05)',
								border: '1px solid rgba(255, 255, 255, 0.1)',
								transition: 'all 0.3s ease',
								'&:hover': {
									borderColor: 'rgba(0, 255, 136, 0.5)',
								},
								'&.Mui-focused': {
									borderColor: '#00ff88',
									boxShadow: '0 0 0 2px rgba(0, 255, 136, 0.2)',
								},
							},
							'& .MuiInputLabel-root': {
								color: '#b0b0b0',
								'&.Mui-focused': {
									color: '#00ff88',
								},
							},
							'& .MuiOutlinedInput-input': {
								color: '#ffffff',
							},
						}}
						InputLabelProps={{
							shrink: true
						}}
					/>

					<ImageUpload 
						onImageUploaded={setImageUrl}
						initialImageUrl={imageUrl}
					/>

					{errorMessage && (
						<Alert severity="error" sx={{ mb: 3 }}>
							{errorMessage}
						</Alert>
					)}

					<Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
						<Button
							disabled={!isValid}
							type="submit"
							variant="contained"
							size="large"
							sx={{
								background: 'linear-gradient(45deg, #00ff88, #00ccff)',
								color: '#000000',
								fontWeight: 700,
								px: 4,
								py: 2,
								borderRadius: '12px',
								fontSize: '16px',
								'&:hover': {
									background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
									transform: 'translateY(-2px)',
									boxShadow: '0 8px 25px rgba(0, 255, 136, 0.4)'
								},
								'&:disabled': {
									background: 'rgba(255, 255, 255, 0.1)',
									color: 'rgba(255, 255, 255, 0.3)'
								}
							}}
						>
							🚀 Создать курс
						</Button>
						<Button
							variant="outlined"
							size="large"
							onClick={() => navigate('/my-courses')}
							sx={{
								borderColor: 'rgba(255, 255, 255, 0.3)',
								color: '#ffffff',
								px: 4,
								py: 2,
								borderRadius: '12px',
								fontWeight: 600,
								'&:hover': {
									borderColor: 'rgba(255, 255, 255, 0.5)',
									backgroundColor: 'rgba(255, 255, 255, 0.1)',
									transform: 'translateY(-2px)'
								}
							}}
						>
							Отмена
						</Button>
					</Box>
				</form>
			</Paper>
		</Container>
	)
}
