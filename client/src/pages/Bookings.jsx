import React from 'react'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import { Course, EmptyState } from '../components'
import { useSelector, useDispatch } from 'react-redux'
import { fetchMyCourses } from '../redux/slices/posts'
import { Link } from 'react-router-dom'

export const Bookings = () => {
	const dispatch = useDispatch()
	const userData = useSelector(state => state.auth.data)
	const { myCourses } = useSelector(state => state.courses)
	
	const isCoursesLoading = myCourses.status === 'loading'

	React.useEffect(() => {
		if (userData) {
			dispatch(fetchMyCourses())
		}
	}, [userData, dispatch])
	
	if (!userData) {
		return null
	}

	// Показываем сообщение, если нет забронированных курсов и загрузка завершена
	if (!isCoursesLoading && myCourses.items.length === 0) {
		return (
			<>
				<div style={{ 
					textAlign: 'center', 
					marginBottom: '50px',
					padding: '40px 20px',
					background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 204, 255, 0.1) 100%)',
					borderRadius: '24px',
					border: '1px solid rgba(0, 255, 136, 0.2)',
					backdropFilter: 'blur(20px)'
				}}>
					<h1 style={{ 
						margin: '0 0 15px 0',
						fontSize: '42px',
						fontWeight: '800',
						background: 'linear-gradient(45deg, #00ff88, #00ccff)',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						backgroundClip: 'text',
						lineHeight: '1.2'
					}}>
						🎫 Мои брони
					</h1>
					<p style={{ 
						margin: '0',
						fontSize: '18px',
						color: '#b0b0b0',
						fontWeight: '500'
					}}>
						Отслеживайте свои забронированные курсы и тренинги
					</p>
				</div>
				<EmptyState
					icon="🎫"
					title="У вас пока нет забронированных курсов"
					description="Забронируйте курсы и тренинги, и они появятся здесь"
					buttonText="Посмотреть курсы"
					buttonAction={() => window.location.href = '/'}
				/>
			</>
		)
	}

	const getStatusColor = (status) => {
		switch (status) {
			case 'предстоит':
				return '#4caf50'
			case 'отменен':
				return '#f44336'
			case 'завершен':
				return '#9e9e9e'
			default:
				return '#2196f3'
		}
	}

	return (
		<>
			<div style={{ 
				textAlign: 'center', 
				marginBottom: '50px',
				padding: '40px 20px',
				background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1) 0%, rgba(0, 204, 255, 0.1) 100%)',
				borderRadius: '24px',
				border: '1px solid rgba(0, 255, 136, 0.2)',
				backdropFilter: 'blur(20px)'
			}}>
				<h1 style={{ 
					margin: '0 0 15px 0',
					fontSize: '42px',
					fontWeight: '800',
					background: 'linear-gradient(45deg, #00ff88, #00ccff)',
					WebkitBackgroundClip: 'text',
					WebkitTextFillColor: 'transparent',
					backgroundClip: 'text',
					lineHeight: '1.2'
				}}>
					🎫 Мои брони
				</h1>
				<p style={{ 
					margin: '0',
					fontSize: '18px',
					color: '#b0b0b0',
					fontWeight: '500'
				}}>
					Отслеживайте свои забронированные курсы и тренинги
				</p>
			</div>
			<Grid container spacing={2} sx={{ justifyContent: 'center' }}>
				{(isCoursesLoading ? [...Array(5)] : myCourses.items).map((obj, index) =>
					isCoursesLoading ? (
						<Grid key={index} item xs={12} sm={6} md={4} lg={4} sx={{ display: 'flex' }}>
							<Course key={index} isLoading={true} />
						</Grid>
					) : (
						<Grid key={index} item xs={12} sm={6} md={4} lg={4} sx={{ display: 'flex' }}>
							<div style={{ position: 'relative' }}>
								<Course
									course_id={obj.course_id}
									title={obj.title}
									description={obj.description}
									imageUrl={obj.image_url}
									price={obj.price}
									datetime={obj.datetime}
									end_datetime={obj.end_datetime}
									participantsCount={obj.participants_count || 0}
									isAuthorized={userData?.user_id}
									isBookedByUser={true}
								/>
								<div 
									style={{
										position: 'absolute',
										top: '10px',
										right: '10px',
										backgroundColor: getStatusColor(obj.user_status),
										color: 'white',
										padding: '5px 10px',
										borderRadius: '15px',
										fontSize: '12px',
										fontWeight: 'bold'
									}}
								>
									{obj.user_status}
								</div>
							</div>
						</Grid>
					)
				)}
			</Grid>
		</>
	)
}
