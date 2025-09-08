import axios from 'axios'

const instance = axios.create({
	baseURL: process.env.REACT_APP_API_URL || 'http://localhost:44445',
})

instance.interceptors.request.use(config => {
	// Используем единый токен для всех пользователей
	const token = window.localStorage.getItem('token')
	if (token) {
		config.headers.Authorization = `Bearer ${token}`
	}
	
	return config
})

export default instance
