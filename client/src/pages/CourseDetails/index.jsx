import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { 
	Container, 
	Typography, 
	Button, 
	Card, 
	CardContent, 
	CardMedia,
	Chip,
	Box,
	CircularProgress,
	Alert,
	Grid
} from '@mui/material'
import { selectIsAuth } from '../../redux/slices/auth'
import { bookCourse, cancelBooking, fetchCourse } from '../../redux/slices/posts'
import { getFullImageUrl } from '../../utils/imageUtils'

export const CourseDetails = () => {
	const { id } = useParams()
	const navigate = useNavigate()
	const dispatch = useDispatch()
	const isAuth = useSelector(selectIsAuth)
	const userData = useSelector(state => state.auth.data)
	const { currentCourse } = useSelector(state => state.courses)
	
	const [isBooking, setIsBooking] = React.useState(false)
	const [errorMessage, setErrorMessage] = React.useState('')

	React.useEffect(() => {
		dispatch(fetchCourse(parseInt(id)))
	}, [dispatch, id])

	const course = currentCourse.data

	const formatDateTime = (startTime, endTime) => {
		const start = new Date(startTime)
		const end = new Date(endTime)
		
		const dateStr = start.toLocaleDateString('ru-RU', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		}).replace(/ г\.$/, '') // Убираем букву "г" и точку в конце
		
		const startTimeStr = start.toLocaleTimeString('ru-RU', {
			hour: '2-digit',
			minute: '2-digit'
		})
		
		const endTimeStr = end.toLocaleTimeString('ru-RU', {
			hour: '2-digit',
			minute: '2-digit'
		})
		
		return `${dateStr} ${startTimeStr} - ${endTimeStr}`
	}

	const getStatusColor = (status) => {
		switch (status) {
			case 'active':
				return 'success'
			case 'cancelled':
				return 'error'
			case 'completed':
				return 'info'
			default:
				return 'default'
		}
	}

	const getStatusText = (status) => {
		switch (status) {
			case 'active':
				return 'Активный'
			case 'cancelled':
				return 'Отменен'
			case 'completed':
				return 'Завершен'
			default:
				return status
		}
	}

	const handleBookCourse = async () => {
		if (!isAuth) {
			navigate('/login')
			return
		}

		try {
			setIsBooking(true)
			setErrorMessage('')
			await dispatch(bookCourse(course.course_id)).unwrap()
			// Обновляем информацию о курсе
			dispatch(fetchCourse(course.course_id))
		} catch (err) {
			console.warn('Ошибка при бронировании:', err)
			setErrorMessage(err.response?.data?.detail || 'Ошибка при бронировании курса')
		} finally {
			setIsBooking(false)
		}
	}

	const handleCancelBooking = async () => {
		try {
			setIsBooking(true)
			setErrorMessage('')
			await dispatch(cancelBooking(course.course_id)).unwrap()
			// Обновляем информацию о курсе
			dispatch(fetchCourse(course.course_id))
		} catch (err) {
			console.warn('Ошибка при отмене бронирования:', err)
			setErrorMessage(err.response?.data?.detail || 'Ошибка при отмене бронирования')
		} finally {
			setIsBooking(false)
		}
	}

	if (currentCourse.status === 'loading') {
		return (
			<Container maxWidth="md">
				<Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
					<CircularProgress />
				</Box>
			</Container>
		)
	}

	if (currentCourse.status === 'error' || !course) {
		return (
			<Container maxWidth="md">
				<Alert severity="error" sx={{ my: 4 }}>
					Курс не найден
				</Alert>
			</Container>
		)
	}

	return (
		<Container maxWidth="md">
			<Box sx={{ my: 4 }}>
				<Button 
					variant="outlined" 
					onClick={() => navigate('/')}
					sx={{ 
						mb: 4,
						borderColor: 'rgba(0, 255, 136, 0.3)',
						color: '#00ff88',
						'&:hover': {
							borderColor: '#00ff88',
							backgroundColor: 'rgba(0, 255, 136, 0.1)'
						}
					}}
				>
					← Назад к курсам
				</Button>

				<Card sx={{
					background: 'linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%)',
					backdropFilter: 'blur(20px)',
					border: '1px solid rgba(0, 255, 136, 0.3)',
					borderRadius: '24px',
					overflow: 'hidden',
					boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)'
				}}>
					{course.image_url && (
						<CardMedia
							component="img"
							height="400"
							image={getFullImageUrl(course.image_url)}
							alt={course.title}
							sx={{ borderRadius: '24px 24px 0 0' }}
						/>
					)}
					<CardContent sx={{ p: 4 }}>
						<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
							<Typography 
								variant="h4" 
								component="h1" 
								sx={{
									fontWeight: 800,
									background: 'linear-gradient(45deg, #00ff88, #00ccff)',
									WebkitBackgroundClip: 'text',
									WebkitTextFillColor: 'transparent',
									backgroundClip: 'text'
								}}
							>
								{course.title}
							</Typography>
							<Chip 
								label={getStatusText(course.status)} 
								color={getStatusColor(course.status)}
								sx={{
									backgroundColor: course.status === 'active' ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 107, 157, 0.2)',
									color: course.status === 'active' ? '#00ff88' : '#ff6b9d',
									border: `1px solid ${course.status === 'active' ? 'rgba(0, 255, 136, 0.3)' : 'rgba(255, 107, 157, 0.3)'}`,
									fontWeight: 600
								}}
							/>
						</Box>

						<Typography 
							variant="body1" 
							sx={{ 
								mb: 4, 
								color: '#b0b0b0',
								fontSize: '18px',
								lineHeight: 1.6
							}}
						>
							{course.description}
						</Typography>

						<Grid container spacing={3} sx={{ mb: 4 }}>
							<Grid item xs={12} sm={6}>
								<Box sx={{
									p: 3,
									background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 204, 255, 0.1) 100%)',
									borderRadius: '16px',
									border: '1px solid rgba(0, 255, 136, 0.2)',
									textAlign: 'center'
								}}>
									<Typography variant="h6" sx={{ color: '#00ff88', fontWeight: 700, mb: 1 }}>
										💰 Цена
									</Typography>
									<Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 800 }}>
										{course.price} ₽
									</Typography>
								</Box>
							</Grid>
							<Grid item xs={12} sm={6}>
								<Box sx={{
									p: 3,
									background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 204, 255, 0.1) 100%)',
									borderRadius: '16px',
									border: '1px solid rgba(0, 255, 136, 0.2)',
									textAlign: 'center'
								}}>
									<Typography variant="h6" sx={{ color: '#00ff88', fontWeight: 700, mb: 1 }}>
										📅 Дата
									</Typography>
									<Typography variant="body1" sx={{ color: '#ffffff', fontWeight: 600 }}>
										{formatDateTime(course.datetime, course.end_datetime)}
									</Typography>
								</Box>
							</Grid>
						</Grid>

						{errorMessage && (
							<Alert 
								severity="error" 
								sx={{ 
									mb: 3,
									backgroundColor: 'rgba(255, 107, 157, 0.1)',
									border: '1px solid rgba(255, 107, 157, 0.3)',
									color: '#ff6b9d'
								}}
							>
								{errorMessage}
							</Alert>
						)}

						{(course.status === 'active' || course.status === 'completed') && (
							<Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
								{!isAuth ? (
									<Button
										variant="contained"
										size="large"
										onClick={() => navigate('/login')}
										sx={{
											background: 'linear-gradient(45deg, #00ff88, #00ccff)',
											color: '#000000',
											fontWeight: 700,
											px: 4,
											py: 2,
											borderRadius: '12px',
											'&:hover': {
												background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
												transform: 'translateY(-2px)',
												boxShadow: '0 8px 25px rgba(0, 255, 136, 0.4)'
											}
										}}
									>
										🚀 Войти для бронирования
									</Button>
								) : course.organizer_id === userData?.user_id ? (
									// Не показываем ничего для собственных курсов
									null
								) : course.is_booked_by_user ? (
									// Показываем кнопку отмены только если курс еще не завершен
									new Date(course.end_datetime) > new Date() ? (
										<Button
											variant="outlined"
											size="large"
											onClick={handleCancelBooking}
											disabled={isBooking}
											sx={{
												borderColor: 'rgba(255, 107, 157, 0.5)',
												color: '#ff6b9d',
												px: 4,
												py: 2,
												borderRadius: '12px',
												fontWeight: 700,
												'&:hover': {
													borderColor: '#ff6b9d',
													backgroundColor: 'rgba(255, 107, 157, 0.1)',
													transform: 'translateY(-2px)'
												}
											}}
										>
											{isBooking ? 'Отмена...' : '❌ Отменить бронирование'}
										</Button>
									) : (
										<Typography variant="h6" sx={{ color: '#00ff88', fontWeight: 700 }}>
											✅ Курс завершен
										</Typography>
									)
								) : (
									// Показываем кнопку бронирования только если курс еще не завершен
									new Date(course.end_datetime) > new Date() ? (
										<Button
											variant="contained"
											size="large"
											onClick={handleBookCourse}
											disabled={isBooking}
											sx={{
												background: 'linear-gradient(45deg, #00ff88, #00ccff)',
												color: '#000000',
												fontWeight: 700,
												px: 4,
												py: 2,
												borderRadius: '12px',
												'&:hover': {
													background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
													transform: 'translateY(-2px)',
													boxShadow: '0 8px 25px rgba(0, 255, 136, 0.4)'
												}
											}}
										>
											{isBooking ? 'Бронирование...' : '🎯 Забронировать курс'}
										</Button>
									) : (
										<Typography variant="h6" sx={{ color: '#ff6b9d', fontWeight: 700 }}>
											⏰ Курс завершен
										</Typography>
									)
								)}
							</Box>
						)}

						{course.status === 'cancelled' && (
							<Alert 
								severity="warning" 
								sx={{ 
									mt: 3,
									backgroundColor: 'rgba(255, 193, 7, 0.1)',
									border: '1px solid rgba(255, 193, 7, 0.3)',
									color: '#ffc107'
								}}
							>
								⚠️ Этот курс был отменен организатором
							</Alert>
						)}
					</CardContent>
				</Card>
			</Box>
		</Container>
	)
}
