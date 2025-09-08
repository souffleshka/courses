import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from '../../axios'

export const fetchCourses = createAsyncThunk('courses/fetchCourses', async (_, { getState }) => {
	const state = getState()
	const isAuth = state.auth.data?.user_id
	
	// Используем авторизованный endpoint если пользователь авторизован
	const endpoint = isAuth ? '/courses/auth/' : '/courses/'
	const { data } = await axios.get(endpoint)
	return data
})

export const fetchMyCourses = createAsyncThunk('courses/fetchMyCourses', async () => {
	const { data } = await axios.get('/courses/my-courses/')
	return data
})

export const fetchCourse = createAsyncThunk('courses/fetchCourse', async (courseId, { getState }) => {
	const state = getState()
	const isAuth = state.auth.data?.user_id
	
	// Используем авторизованный endpoint если пользователь авторизован
	const endpoint = isAuth ? `/courses/auth/${courseId}` : `/courses/${courseId}`
	const { data } = await axios.get(endpoint)
	return data
})

export const bookCourse = createAsyncThunk('courses/bookCourse', async (courseId) => {
	const { data } = await axios.post('/courses/book/', { course_id: courseId })
	return data
})

export const cancelBooking = createAsyncThunk('courses/cancelBooking', async (courseId) => {
	await axios.delete(`/courses/book/${courseId}`)
	return courseId
})

const initialState = {
	courses: {
		items: [],
		status: 'loading',
	},
	myCourses: {
		items: [],
		status: 'loading',
	},
	bookings: {
		items: [],
		status: 'loading',
	},
	currentCourse: {
		data: null,
		status: 'loading',
	},
}
const coursesSlice = createSlice({
	name: 'courses',
	initialState,
	reducer: {},
	extraReducers: {
		//get courses
		[fetchCourses.pending]: state => {
			state.courses.items = []
			state.courses.status = 'loading'
		},
		[fetchCourses.fulfilled]: (state, action) => {
			state.courses.items = action.payload
			state.courses.status = 'loaded'
		},
		[fetchCourses.rejected]: state => {
			state.courses.items = []
			state.courses.status = 'error'
		},
		//get my courses (забронированные курсы пользователя)
		[fetchMyCourses.pending]: state => {
			state.myCourses.items = []
			state.myCourses.status = 'loading'
		},
		[fetchMyCourses.fulfilled]: (state, action) => {
			state.myCourses.items = action.payload
			state.myCourses.status = 'loaded'
		},
		[fetchMyCourses.rejected]: state => {
			state.myCourses.items = []
			state.myCourses.status = 'error'
		},
		//get single course
		[fetchCourse.pending]: state => {
			state.currentCourse.data = null
			state.currentCourse.status = 'loading'
		},
		[fetchCourse.fulfilled]: (state, action) => {
			state.currentCourse.data = action.payload
			state.currentCourse.status = 'loaded'
		},
		[fetchCourse.rejected]: state => {
			state.currentCourse.data = null
			state.currentCourse.status = 'error'
		},
		//book course
		[bookCourse.fulfilled]: (state, action) => {
			// Обновляем статус курса в списке
			const courseId = action.payload.course_id
			const course = state.courses.items.find(c => c.course_id === courseId)
			if (course) {
				course.is_booked_by_user = true
			}
			// Обновляем текущий курс
			if (state.currentCourse.data && state.currentCourse.data.course_id === courseId) {
				state.currentCourse.data.is_booked_by_user = true
			}
		},
		//cancel booking
		[cancelBooking.fulfilled]: (state, action) => {
			const courseId = action.payload
			// Обновляем статус курса в списке
			const course = state.courses.items.find(c => c.course_id === courseId)
			if (course) {
				course.is_booked_by_user = false
			}
			// Обновляем текущий курс
			if (state.currentCourse.data && state.currentCourse.data.course_id === courseId) {
				state.currentCourse.data.is_booked_by_user = false
			}
			// Удаляем из моих курсов
			state.myCourses.items = state.myCourses.items.filter(
				c => c.course_id !== courseId
			)
		},
	},
})
export const coursesReducer = coursesSlice.reducer
