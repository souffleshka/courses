import React from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { 
	Container, 
	Typography, 
	Button, 
	TextField, 
	Paper,
	Alert,
	Box,
	CircularProgress
} from '@mui/material'
import { 
	fetchUpdateCourse,
	fetchMyCreatedCourses,
	selectIsAuth,
	selectMyCreatedCourses,
	selectMyCreatedCoursesStatus
} from '../../redux/slices/auth'
import { ImageUpload } from '../../components/ImageUpload'
import { getFullImageUrl } from '../../utils/imageUtils'

export const EditCourse = () => {
	const isAuth = useSelector(selectIsAuth)
	const myCreatedCourses = useSelector(selectMyCreatedCourses)
	const myCreatedCoursesStatus = useSelector(selectMyCreatedCoursesStatus)
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const { courseId } = useParams()
	const [errorMessage, setErrorMessage] = React.useState('')
	const [imageUrl, setImageUrl] = React.useState('')

	// Загружаем курсы при инициализации компонента
	React.useEffect(() => {
		if (myCreatedCoursesStatus === 'loading' || myCreatedCourses.length === 0) {
			dispatch(fetchMyCreatedCourses())
		}
	}, [dispatch, myCreatedCoursesStatus, myCreatedCourses.length])

	// Находим курс для редактирования
	const course = myCreatedCourses.find(c => c.course_id === parseInt(courseId))

	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
		reset
	} = useForm({
		defaultValues: {
			title: course?.title || '',
			description: course?.description || '',
		},
		mode: 'onChange',
	})

	// Обновляем форму при загрузке курса
	React.useEffect(() => {
		if (course) {
			reset({
				title: course.title,
				description: course.description,
			})
			// Преобразуем относительный URL в абсолютный
			setImageUrl(getFullImageUrl(course.image_url) || '')
		}
	}, [course, reset])

	const onSubmit = async (values) => {
		try {
			setErrorMessage('')
			
			// Преобразуем полный URL изображения обратно в относительный для бэкенда
			const relativeImageUrl = imageUrl && imageUrl.startsWith('http') 
				? imageUrl.replace(`${process.env.REACT_APP_API_URL || 'http://localhost:44445'}`, '')
				: imageUrl
			
			const courseData = {
				...values,
				image_url: relativeImageUrl
			}
			
			// Логирование для отладки
			console.log('🔍 Отправляемые данные курса:', courseData)
			console.log('🔍 Course ID:', courseId)
			console.log('🔍 Исходный imageUrl:', imageUrl)
			console.log('🔍 Относительный imageUrl:', relativeImageUrl)
			
			await dispatch(fetchUpdateCourse({ courseId: parseInt(courseId), courseData })).unwrap()
			navigate('/my-courses')
		} catch (err) {
			console.error('❌ Ошибка при обновлении курса:', err)
			console.error('❌ Response data:', err.response?.data)
			console.error('❌ Response status:', err.response?.status)
			setErrorMessage(err.response?.data?.detail || 'Ошибка при обновлении курса')
		}
	}

	if (!isAuth) {
		return <Navigate to="/login" />
	}

	if (myCreatedCoursesStatus === 'loading') {
		return (
			<Container maxWidth="md">
				<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
					<CircularProgress />
				</Box>
			</Container>
		)
	}

	if (!course) {
		return (
			<Container maxWidth="md">
				<Alert severity="error">
					Курс не найден
				</Alert>
			</Container>
		)
	}

	// Проверяем, можно ли редактировать курс (только если он в будущем)
	const courseStartTime = new Date(course.datetime)
	const now = new Date()
	const canEdit = courseStartTime > now

	if (!canEdit) {
		return (
			<Container maxWidth="md">
				<Alert severity="warning">
					Этот курс нельзя редактировать, так как время его проведения уже прошло
				</Alert>
				<Button
					variant="outlined"
					onClick={() => navigate('/my-courses')}
					sx={{ mt: 2 }}
				>
					Вернуться к курсам
				</Button>
			</Container>
		)
	}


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
						✏️ Редактирование курса
					</Typography>
					<Typography 
						variant="body1" 
						sx={{ 
							color: '#b0b0b0',
							fontSize: '18px',
							fontWeight: '500'
						}}
					>
						Внесите изменения в свою образовательную программу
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
							💾 Сохранить изменения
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
