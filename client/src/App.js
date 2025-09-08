import React from 'react'
import Container from '@mui/material/Container'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Route, Routes } from 'react-router-dom'
import { Header } from './components'
import { 
	Home, 
	MyCourses, 
	Registration, 
	Login,
	CreateCourse,
	CourseDetails
} from './pages'
import { EditCourse } from './pages/EditCourse'
import { Bookings } from './pages/Bookings'
import { useDispatch } from 'react-redux'
import { fetchAuthMe } from './redux/slices/auth'
import { theme } from './theme'

function App() {
	const dispatch = useDispatch()

	React.useEffect(() => {
		const token = window.localStorage.getItem('token')
		
		if (token) {
			dispatch(fetchAuthMe())
		}
	}, [])

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<Header />
			<Container maxWidth='lg'>
				<Routes>
					<Route path='/' element={<Home />} />
					<Route path='/my-courses' element={<MyCourses />} />
					<Route path='/bookings' element={<Bookings />} />
					<Route path='/login' element={<Login />} />
					<Route path='/register' element={<Registration />} />
					<Route path='/course/:id' element={<CourseDetails />} />
					<Route path='/create-course' element={<CreateCourse />} />
					<Route path='/edit-course/:courseId' element={<EditCourse />} />
				</Routes>
			</Container>
		</ThemeProvider>
	)
}

export default App
