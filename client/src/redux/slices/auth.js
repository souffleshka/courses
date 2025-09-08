import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from '../../axios'

export const fetchAuth = createAsyncThunk('auth/fetchAuth', async params => {
	const { data } = await axios.post('/auth/login', params)
	return data
})

export const fetchAuthMe = createAsyncThunk('auth/fetchAuthMe', async () => {
	const { data } = await axios.get('/auth/me')
	return data
})

export const fetchRegister = createAsyncThunk(
	'auth/fetchRegister',
	async params => {
		const { data } = await axios.post('/auth/register', params)
		return data
	}
)

// Функции для работы с созданными курсами
export const fetchMyCreatedCourses = createAsyncThunk(
	'auth/fetchMyCreatedCourses',
	async () => {
		const { data } = await axios.get('/courses/my-created-courses/')
		return data
	}
)

export const fetchCreateCourse = createAsyncThunk(
	'auth/fetchCreateCourse',
	async (params) => {
		const { data } = await axios.post('/courses/', params)
		return data
	}
)

export const fetchUpdateCourse = createAsyncThunk(
	'auth/fetchUpdateCourse',
	async ({ courseId, courseData }) => {
		console.log('🔍 Redux: Отправляем запрос на обновление курса', courseId, courseData)
		try {
			const { data } = await axios.put(`/courses/${courseId}`, courseData)
			console.log('✅ Redux: Курс успешно обновлен', data)
			return data
		} catch (error) {
			console.error('❌ Redux: Ошибка при обновлении курса:', error)
			console.error('❌ Redux: Response data:', error.response?.data)
			console.error('❌ Redux: Response status:', error.response?.status)
			throw error
		}
	}
)

export const fetchDeleteCourse = createAsyncThunk(
	'auth/fetchDeleteCourse',
	async (courseId) => {
		await axios.delete(`/courses/${courseId}`)
		return courseId
	}
)

export const fetchCancelCourse = createAsyncThunk(
	'auth/fetchCancelCourse',
	async (courseId) => {
		await axios.patch(`/courses/${courseId}/cancel`)
		return courseId
	}
)

export const fetchResumeCourse = createAsyncThunk(
	'auth/fetchResumeCourse',
	async (courseId) => {
		await axios.patch(`/courses/${courseId}/resume`)
		return courseId
	}
)

const initialState = {
	data: null,
	status: 'loading',
	myCreatedCourses: [],
	myCreatedCoursesStatus: 'loading',
}

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		logout: state => {
			state.data = null
			state.myCreatedCourses = []
			state.myCreatedCoursesStatus = 'loading'
		},
	},
	extraReducers: {
		//authentication
		[fetchAuth.pending]: state => {
			state.data = null
			state.status = 'loading'
		},
		[fetchAuth.fulfilled]: (state, action) => {
			state.data = action.payload
			state.status = 'loaded'
		},
		[fetchAuth.rejected]: state => {
			state.data = null
			state.status = 'error'
		},
		//info about login user
		[fetchAuthMe.pending]: state => {
			state.data = null
			state.status = 'loading'
		},
		[fetchAuthMe.fulfilled]: (state, action) => {
			state.data = action.payload
			state.status = 'loaded'
		},
		[fetchAuthMe.rejected]: state => {
			state.data = null
			state.status = 'error'
		},
		//registration
		[fetchRegister.pending]: state => {
			state.data = null
			state.status = 'loading'
		},
		[fetchRegister.fulfilled]: (state, action) => {
			state.data = action.payload
			state.status = 'loaded'
		},
		[fetchRegister.rejected]: state => {
			state.data = null
			state.status = 'error'
		},

		// Мои созданные курсы
		[fetchMyCreatedCourses.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
			state.myCreatedCourses = []
		},
		[fetchMyCreatedCourses.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			state.myCreatedCourses = action.payload
		},
		[fetchMyCreatedCourses.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
			state.myCreatedCourses = []
		},

		// Создание курса
		[fetchCreateCourse.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
		},
		[fetchCreateCourse.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			state.myCreatedCourses.push(action.payload)
		},
		[fetchCreateCourse.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
		},

		// Обновление курса
		[fetchUpdateCourse.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
		},
		[fetchUpdateCourse.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			const updatedCourse = action.payload
			const index = state.myCreatedCourses.findIndex(course => course.course_id === updatedCourse.course_id)
			if (index !== -1) {
				state.myCreatedCourses[index] = updatedCourse
			}
		},
		[fetchUpdateCourse.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
		},

		// Удаление курса
		[fetchDeleteCourse.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
		},
		[fetchDeleteCourse.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			const courseId = action.payload
			state.myCreatedCourses = state.myCreatedCourses.filter(course => course.course_id !== courseId)
		},
		[fetchDeleteCourse.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
		},

		// Отмена курса
		[fetchCancelCourse.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
		},
		[fetchCancelCourse.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			const courseId = action.payload
			const course = state.myCreatedCourses.find(course => course.course_id === courseId)
			if (course) {
				course.status = 'cancelled'
			}
		},
		[fetchCancelCourse.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
		},

		// Возобновление курса
		[fetchResumeCourse.pending]: state => {
			state.myCreatedCoursesStatus = 'loading'
		},
		[fetchResumeCourse.fulfilled]: (state, action) => {
			state.myCreatedCoursesStatus = 'loaded'
			const courseId = action.payload
			const course = state.myCreatedCourses.find(course => course.course_id === courseId)
			if (course) {
				course.status = 'active'
			}
		},
		[fetchResumeCourse.rejected]: state => {
			state.myCreatedCoursesStatus = 'error'
		},
	},
})

export const selectIsAuth = state => {
	return Boolean(state.auth.data)
}

export const selectUserRole = state => {
	return state.auth.data?.role || 'user'
}

export const selectMyCreatedCourses = state => state.auth.myCreatedCourses
export const selectMyCreatedCoursesStatus = state => state.auth.myCreatedCoursesStatus

export const authReducer = authSlice.reducer
export const { logout } = authSlice.actions
