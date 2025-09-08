import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from '../../axios'

// Асинхронные действия для организаторов
export const fetchOrganizerRegister = createAsyncThunk(
  'organizer/fetchOrganizerRegister',
  async (params) => {
    const { data } = await axios.post('/organizers/register', params)
    return data
  }
)

export const fetchOrganizerLogin = createAsyncThunk(
  'organizer/fetchOrganizerLogin',
  async (params) => {
    const { data } = await axios.post('/organizers/login', params)
    return data
  }
)

export const fetchOrganizerMe = createAsyncThunk(
  'organizer/fetchOrganizerMe',
  async () => {
    const { data } = await axios.get('/organizers/me')
    return data
  }
)

export const fetchOrganizerCourses = createAsyncThunk(
  'organizer/fetchOrganizerCourses',
  async () => {
    const { data } = await axios.get('/courses/organizer/my-courses/')
    return data
  }
)

export const fetchCreateCourse = createAsyncThunk(
  'organizer/fetchCreateCourse',
  async (params) => {
    const { data } = await axios.post('/courses/', params)
    return data
  }
)

export const fetchCancelCourse = createAsyncThunk(
  'organizer/fetchCancelCourse',
  async (courseId) => {
    await axios.delete(`/courses/${courseId}`)
    return courseId
  }
)

const initialState = {
  data: null,
  status: 'loading',
  courses: [],
  coursesStatus: 'loading',
}

const organizerSlice = createSlice({
  name: 'organizer',
  initialState,
  reducers: {
    logout: (state) => {
      state.data = null
      state.status = 'loading'
      state.courses = []
      state.coursesStatus = 'loading'
    },
    clearCourses: (state) => {
      state.courses = []
      state.coursesStatus = 'loading'
    }
  },
  extraReducers: {
    // Регистрация организатора
    [fetchOrganizerRegister.pending]: (state) => {
      state.status = 'loading'
      state.data = null
    },
    [fetchOrganizerRegister.fulfilled]: (state, action) => {
      state.status = 'loaded'
      state.data = action.payload
    },
    [fetchOrganizerRegister.rejected]: (state) => {
      state.status = 'error'
      state.data = null
    },

    // Вход организатора
    [fetchOrganizerLogin.pending]: (state) => {
      state.status = 'loading'
      state.data = null
    },
    [fetchOrganizerLogin.fulfilled]: (state, action) => {
      state.status = 'loaded'
      state.data = action.payload
    },
    [fetchOrganizerLogin.rejected]: (state) => {
      state.status = 'error'
      state.data = null
    },

    // Получение данных организатора
    [fetchOrganizerMe.pending]: (state) => {
      state.status = 'loading'
      state.data = null
    },
    [fetchOrganizerMe.fulfilled]: (state, action) => {
      state.status = 'loaded'
      state.data = action.payload
    },
    [fetchOrganizerMe.rejected]: (state) => {
      state.status = 'error'
      state.data = null
    },

    // Получение курсов организатора
    [fetchOrganizerCourses.pending]: (state) => {
      state.coursesStatus = 'loading'
      state.courses = []
    },
    [fetchOrganizerCourses.fulfilled]: (state, action) => {
      state.coursesStatus = 'loaded'
      state.courses = action.payload
    },
    [fetchOrganizerCourses.rejected]: (state) => {
      state.coursesStatus = 'error'
      state.courses = []
    },

    // Создание курса
    [fetchCreateCourse.pending]: (state) => {
      state.coursesStatus = 'loading'
    },
    [fetchCreateCourse.fulfilled]: (state, action) => {
      state.coursesStatus = 'loaded'
      state.courses.push(action.payload)
    },
    [fetchCreateCourse.rejected]: (state) => {
      state.coursesStatus = 'error'
    },

    // Отмена курса
    [fetchCancelCourse.pending]: (state) => {
      state.coursesStatus = 'loading'
    },
    [fetchCancelCourse.fulfilled]: (state, action) => {
      state.coursesStatus = 'loaded'
      const courseId = action.payload
      const course = state.courses.find(course => course.course_id === courseId)
      if (course) {
        course.status = 'cancelled'
      }
    },
    [fetchCancelCourse.rejected]: (state) => {
      state.coursesStatus = 'error'
    },
  },
})

export const { logout, clearCourses } = organizerSlice.actions

export const selectIsOrganizerAuth = (state) => Boolean(state.organizer.data)
export const selectOrganizerData = (state) => state.organizer.data
export const selectOrganizerCourses = (state) => state.organizer.courses
export const selectOrganizerCoursesStatus = (state) => state.organizer.coursesStatus

export const organizerReducer = organizerSlice.reducer
