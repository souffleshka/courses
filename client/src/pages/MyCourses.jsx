import React from 'react'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import { Course, EmptyState } from '../components'
import { useSelector, useDispatch } from 'react-redux'
import { fetchMyCreatedCourses, fetchCancelCourse, fetchDeleteCourse, fetchResumeCourse } from '../redux/slices/auth'
import { Link, useNavigate } from 'react-router-dom'

export const MyCourses = () => {
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const userData = useSelector(state => state.auth.data)
	const myCreatedCourses = useSelector(state => state.auth.myCreatedCourses)
	const myCreatedCoursesStatus = useSelector(state => state.auth.myCreatedCoursesStatus)
	
	const isCoursesLoading = myCreatedCoursesStatus === 'loading'

	React.useEffect(() => {
		if (userData) {
			dispatch(fetchMyCreatedCourses())
		}
	}, [userData, dispatch])

	const handleCancelCourse = (courseId) => {
		if (window.confirm('Вы действительно хотите отменить этот курс?')) {
			dispatch(fetchCancelCourse(courseId))
		}
	}

	const handleDeleteCourse = (courseId) => {
		if (window.confirm('Вы действительно хотите удалить этот курс? Это действие нельзя отменить.')) {
			dispatch(fetchDeleteCourse(courseId))
		}
	}

	const handleResumeCourse = (courseId) => {
		if (window.confirm('Вы действительно хотите возобновить этот курс?')) {
			dispatch(fetchResumeCourse(courseId))
		}
	}

	const handleCreateCourse = () => {
		navigate('/create-course')
	}
	
	if (!userData) {
		return null
	}

	// Показываем сообщение, если нет созданных курсов и загрузка завершена
	if (!isCoursesLoading && myCreatedCourses.length === 0) {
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
						🚀 Мои курсы
					</h1>
					<p style={{ 
						margin: '0',
						fontSize: '18px',
						color: '#b0b0b0',
						fontWeight: '500'
					}}>
						Управляйте своими образовательными программами
					</p>
				</div>
				<EmptyState
					icon="📚"
					title="У вас пока нет созданных курсов"
					description="Создайте свой первый курс и начните обучать других"
					buttonText="Создать курс"
					buttonAction={handleCreateCourse}
				/>
			</>
		)
	}

	const getStatusColor = (status) => {
		switch (status) {
			case 'active':
				return '#4caf50'
			case 'cancelled':
				return '#f44336'
			case 'completed':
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
					margin: '0 0 20px 0',
					fontSize: '42px',
					fontWeight: '800',
					background: 'linear-gradient(45deg, #00ff88, #00ccff)',
					WebkitBackgroundClip: 'text',
					WebkitTextFillColor: 'transparent',
					backgroundClip: 'text',
					lineHeight: '1.2'
				}}>
					🚀 Мои курсы
				</h1>
				<p style={{ 
					margin: '0 0 25px 0',
					fontSize: '18px',
					color: '#b0b0b0',
					fontWeight: '500'
				}}>
					Управляйте своими образовательными программами
				</p>
				<Button 
					variant="contained" 
					size="large"
					onClick={handleCreateCourse}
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
						}
					}}
				>
					🌟 Создать новый курс
				</Button>
			</div>
			<Grid container spacing={2} sx={{ justifyContent: 'center' }}>
				{(isCoursesLoading ? [...Array(5)] : myCreatedCourses).map((obj, index) =>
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
									participantsCount={obj.participants_count}
									isAuthorized={userData?.user_id}
									isBookedByUser={false}
									hideDetailsButton={true}
									hasActionButtons={true}
								/>
								<div 
									style={{
										position: 'absolute',
										top: '10px',
										right: '10px',
										backgroundColor: getStatusColor(obj.status),
										color: 'white',
										padding: '5px 10px',
										borderRadius: '15px',
										fontSize: '12px',
										fontWeight: 'bold'
									}}
								>
									{obj.status === 'active' ? 'Активный' : 
									 obj.status === 'cancelled' ? 'Отменен' : 'Завершен'}
								</div>
								{obj.status === 'active' && (
									<div style={{
										position: 'absolute',
										bottom: '15px',
										left: '15px',
										right: '15px',
										display: 'flex',
										gap: '8px',
										justifyContent: 'space-between'
									}}>
										<Button
											component={Link}
											to={`/course/${obj.course_id}`}
											variant="contained"
											size="small"
											sx={{
												background: 'linear-gradient(45deg, #00ff88, #00ccff)',
												color: '#000000',
												fontWeight: 600,
												fontSize: '12px',
												px: 2,
												py: 1,
												borderRadius: '8px',
												minWidth: '80px',
												'&:hover': {
													background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
													transform: 'translateY(-1px)',
													boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)'
												}
											}}
										>
											Подробнее
										</Button>
										{/* Показываем кнопки редактирования и отмены только для активных курсов в будущем */}
										{new Date(obj.end_datetime) > new Date() && (
											<>
												<Button
													component={Link}
													to={`/edit-course/${obj.course_id}`}
													variant="contained"
													size="small"
													sx={{
														background: 'linear-gradient(45deg, #00ff88, #00ccff)',
														color: '#000000',
														fontWeight: 600,
														fontSize: '12px',
														px: 2,
														py: 1,
														borderRadius: '8px',
														minWidth: '80px',
														'&:hover': {
															background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
															transform: 'translateY(-1px)',
															boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)'
														}
													}}
												>
													Редактировать
												</Button>
												<Button
													variant="outlined"
													size="small"
													onClick={() => handleCancelCourse(obj.course_id)}
													sx={{
														borderColor: 'rgba(255, 107, 157, 0.5)',
														color: '#ff6b9d',
														fontWeight: 600,
														fontSize: '12px',
														px: 2,
														py: 1,
														borderRadius: '8px',
														minWidth: '80px',
														'&:hover': {
															borderColor: '#ff6b9d',
															backgroundColor: 'rgba(255, 107, 157, 0.1)',
															transform: 'translateY(-1px)'
														}
													}}
												>
													Отменить
												</Button>
											</>
										)}
									</div>
								)}
								{obj.status === 'cancelled' && (
									<div style={{
										position: 'absolute',
										bottom: '15px',
										left: '15px',
										right: '15px',
										display: 'flex',
										gap: '8px',
										justifyContent: 'space-between'
									}}>
										<Button
											component={Link}
											to={`/course/${obj.course_id}`}
											variant="contained"
											size="small"
											sx={{
												background: 'linear-gradient(45deg, #00ff88, #00ccff)',
												color: '#000000',
												fontWeight: 600,
												fontSize: '12px',
												px: 2,
												py: 1,
												borderRadius: '8px',
												minWidth: '80px',
												'&:hover': {
													background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
													transform: 'translateY(-1px)',
													boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)'
												}
											}}
										>
											Подробнее
										</Button>
										<Button
											variant="contained"
											size="small"
											onClick={() => handleResumeCourse(obj.course_id)}
											sx={{
												background: 'linear-gradient(45deg, #00ff88, #00ccff)',
												color: '#000000',
												fontWeight: 600,
												fontSize: '12px',
												px: 2,
												py: 1,
												borderRadius: '8px',
												minWidth: '80px',
												'&:hover': {
													background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
													transform: 'translateY(-1px)',
													boxShadow: '0 4px 12px rgba(0, 255, 136, 0.3)'
												}
											}}
										>
											Возобновить
										</Button>
										<Button
											variant="outlined"
											size="small"
											onClick={() => handleDeleteCourse(obj.course_id)}
											sx={{
												borderColor: 'rgba(255, 107, 157, 0.5)',
												color: '#ff6b9d',
												fontWeight: 600,
												fontSize: '12px',
												px: 2,
												py: 1,
												borderRadius: '8px',
												minWidth: '80px',
												'&:hover': {
													borderColor: '#ff6b9d',
													backgroundColor: 'rgba(255, 107, 157, 0.1)',
													transform: 'translateY(-1px)'
												}
											}}
										>
											Удалить
										</Button>
									</div>
								)}
							</div>
						</Grid>
					)
				)}
			</Grid>
		</>
	)
}
