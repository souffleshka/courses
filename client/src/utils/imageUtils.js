/**
 * Преобразует относительный URL изображения в абсолютный
 * @param {string} imageUrl - URL изображения (может быть относительным или абсолютным)
 * @returns {string} - Абсолютный URL изображения
 */
export const getFullImageUrl = (imageUrl) => {
	if (!imageUrl) return null
	if (imageUrl.startsWith('http')) return imageUrl
	return `${process.env.REACT_APP_API_URL || 'http://localhost:44445'}${imageUrl}`
}
