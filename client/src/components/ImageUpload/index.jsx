import React, { useState, useEffect } from 'react'
import { 
	Box, 
	Button, 
	Typography, 
	CircularProgress,
	Alert,
	Paper
} from '@mui/material'
import { CloudUpload, Image as ImageIcon } from '@mui/icons-material'
import axios from '../../axios'
import { getFullImageUrl } from '../../utils/imageUtils'
import styles from './ImageUpload.module.scss'

export const ImageUpload = ({ onImageUploaded, initialImageUrl = null }) => {
	const [isUploading, setIsUploading] = useState(false)
	const [uploadedImageUrl, setUploadedImageUrl] = useState(getFullImageUrl(initialImageUrl))
	const [error, setError] = useState('')
	const [dragActive, setDragActive] = useState(false)

	// Обновляем изображение при изменении initialImageUrl
	useEffect(() => {
		const fullUrl = getFullImageUrl(initialImageUrl)
		setUploadedImageUrl(fullUrl)
		if (fullUrl) {
			onImageUploaded(fullUrl)
		}
	}, [initialImageUrl, onImageUploaded])

	const handleFileSelect = async (file) => {
		if (!file) return

		// Валидация файла
		if (!file.type.startsWith('image/')) {
			setError('Пожалуйста, выберите изображение')
			return
		}

		if (file.size > 5 * 1024 * 1024) { // 5MB
			setError('Размер файла не должен превышать 5MB')
			return
		}

		setIsUploading(true)
		setError('')

		try {
			const formData = new FormData()
			formData.append('file', file)

			const response = await axios.post('/api/v1/upload-image', formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
				},
			})

			const imageUrl = response.data.url
			// Преобразуем относительный URL в абсолютный
			const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${process.env.REACT_APP_API_URL || 'http://localhost:44445'}${imageUrl}`
			setUploadedImageUrl(fullImageUrl)
			onImageUploaded(fullImageUrl)
		} catch (err) {
			console.error('Ошибка загрузки:', err)
			setError('Ошибка при загрузке изображения')
		} finally {
			setIsUploading(false)
		}
	}

	const handleDrop = (e) => {
		e.preventDefault()
		setDragActive(false)
		
		const files = e.dataTransfer.files
		if (files && files[0]) {
			handleFileSelect(files[0])
		}
	}

	const handleDragOver = (e) => {
		e.preventDefault()
		setDragActive(true)
	}

	const handleDragLeave = (e) => {
		e.preventDefault()
		setDragActive(false)
	}

	const handleFileInputChange = (e) => {
		const file = e.target.files[0]
		if (file) {
			handleFileSelect(file)
		}
	}

	return (
		<Box sx={{ mb: 2 }}>
			<Typography variant="subtitle1" sx={{ mb: 1 }}>
				Изображение курса
			</Typography>
			
			{uploadedImageUrl ? (
				<Box>
					<img 
						src={uploadedImageUrl} 
						alt="Предварительный просмотр" 
						style={{ 
							maxWidth: '100%', 
							maxHeight: '300px', 
							objectFit: 'cover',
							borderRadius: '8px',
							marginBottom: '10px'
						}} 
					/>
					<Button 
						variant="outlined" 
						color="error" 
						size="small"
						onClick={() => {
							setUploadedImageUrl('')
							onImageUploaded('')
						}}
					>
						Удалить изображение
					</Button>
				</Box>
			) : (
				<Paper
					variant="outlined"
					sx={{
						p: 3,
						textAlign: 'center',
						border: dragActive ? '2px dashed #1976d2' : '2px dashed #ccc',
						borderRadius: 2,
						backgroundColor: dragActive ? '#f5f5f5' : 'transparent',
						cursor: 'pointer',
						transition: 'all 0.3s ease',
					}}
					onDrop={handleDrop}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onClick={() => document.getElementById('file-input').click()}
				>
					<input
						id="file-input"
						type="file"
						accept="image/*"
						onChange={handleFileInputChange}
						style={{ display: 'none' }}
					/>
					
					{isUploading ? (
						<Box>
							<CircularProgress sx={{ mb: 2 }} />
							<Typography>Загрузка изображения...</Typography>
						</Box>
					) : (
						<Box>
							<CloudUpload sx={{ fontSize: 48, color: '#666', mb: 2 }} />
							<Typography variant="h6" sx={{ mb: 1 }}>
								Перетащите изображение сюда или нажмите для выбора
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Поддерживаются форматы: JPG, PNG, GIF (максимум 5MB)
							</Typography>
						</Box>
					)}
				</Paper>
			)}

			{error && (
				<Alert severity="error" sx={{ mt: 2 }}>
					{error}
				</Alert>
			)}
		</Box>
	)
}
