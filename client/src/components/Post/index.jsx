import React from 'react'
import clsx from 'clsx'
import { Link } from 'react-router-dom'

import styles from './Post.module.scss'
import { getFullImageUrl } from '../../utils/imageUtils'

import { PostSkeleton } from './Skeleton'

export const Course = ({
	course_id,
	title,
	description,
	imageUrl,
	price,
	datetime,
	end_datetime,
	participantsCount,
	children,
	isFullPost,
	isLoading,
	isAuthorized,
	isBookedByUser,
	hideDetailsButton = false,
	hasActionButtons = false,
}) => {
	
	const formatDate = (startTime) => {
		const start = new Date(startTime)
		const dateStr = start.toLocaleDateString('ru-RU', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		})
		// Убираем букву "г" и точку в конце
		return dateStr.replace(/ г\.$/, '')
	}

	const formatTime = (startTime, endTime) => {
		if (!startTime || !endTime) {
			return 'Время не указано'
		}
		
		const start = new Date(startTime)
		const end = new Date(endTime)
		
		// Проверяем, что даты валидны
		if (isNaN(start.getTime()) || isNaN(end.getTime())) {
			return 'Время не указано'
		}
		
		const startTimeStr = start.toLocaleTimeString('ru-RU', {
			hour: '2-digit',
			minute: '2-digit'
		})
		
		const endTimeStr = end.toLocaleTimeString('ru-RU', {
			hour: '2-digit',
			minute: '2-digit'
		})
		
		return `${startTimeStr} - ${endTimeStr}`
	}

	if (isLoading) {
		return <PostSkeleton />
	}

	return (
		<div
			className={clsx(styles.root, { [styles.rootFull]: isFullPost })}
		>
			{imageUrl &&
				(isFullPost ? (
					<img
						className={clsx(styles.image, { [styles.imageFull]: isFullPost })}
						src={getFullImageUrl(imageUrl)}
						alt={title}
					/>
				) : (
					<Link to={`/course/${course_id}`}>
						<img
							className={clsx(styles.image, { [styles.imageFull]: isFullPost })}
							src={getFullImageUrl(imageUrl)}
							alt={title}
						/>
					</Link>
				))}

			<div className={`${styles.wrapper} ${hasActionButtons ? styles.withButtons : ''}`}>
				<div className={styles.indention}>
					<h2
						className={clsx(styles.title, { [styles.titleFull]: isFullPost })}
					>
						{isFullPost ? title : <Link to={`/course/${course_id}`}>{title}</Link>}
					</h2>

					{children && <div className={styles.content}>{children}</div>}
					
					<div className={styles.courseDetails}>
						<div className={`${styles.datetime} datetime`}>
							<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
									<span>📅</span>
									<span>{formatDate(datetime)}</span>
								</div>
								<span style={{ fontSize: '14px', color: '#b0b0b0' }}>
									{formatTime(datetime, end_datetime)}
								</span>
							</div>
						</div>
						<div className={styles.price}>
							💰 {price} руб.
						</div>
						<div className={styles.participants}>
							👥 {participantsCount} участников
						</div>
					</div>
					
					{!hideDetailsButton && (
						<Link to={`/course/${course_id}`}>
							<button className={styles.button}>
								Подробнее
							</button>
						</Link>
					)}
				</div>
			</div>
		</div>
	)
}
