import React from 'react'
import Grid from '@mui/material/Grid'

import { Course } from '../components/Post'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/posts'

export const Home = () => {
	const dispatch = useDispatch()
	const { courses } = useSelector(state => state.courses)
	const userData = useSelector(state => state.auth.data)

	const isCoursesLoading = courses.status === 'loading'

	React.useEffect(() => {
		dispatch(fetchCourses())
	}, [])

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
					🚀 Космические курсы
				</h1>
				<p style={{ 
					margin: '0',
					fontSize: '18px',
					color: '#b0b0b0',
					fontWeight: '500'
				}}>
					Откройте новые горизонты знаний в нашем образовательном пространстве
				</p>
			</div>
			<Grid container spacing={2} sx={{ justifyContent: 'center' }}>
				{(isCoursesLoading ? [...Array(6)] : courses.items).map((obj, index) =>
					isCoursesLoading ? (
						<Grid key={index} item xs={12} sm={6} md={4} lg={4} sx={{ display: 'flex' }}>
							<Course key={index} isLoading={true} />
						</Grid>
					) : (
						<Grid key={index} item xs={12} sm={6} md={4} lg={4} sx={{ display: 'flex' }}>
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
								isBookedByUser={obj.is_booked_by_user}
							/>
						</Grid>
					)
				)}
			</Grid>
		</>
	)
}
