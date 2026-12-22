// Purpose: This file will handle communication between React and your Django Course APIs. Keeping API calls separate from JSX makes our frontend easier to maintain.


import api from '../../../services/api'

// Get all courses
export const getCourses = async () => {
    const response = await api.get('learning/courses/')

    return response.data
}

// Get one course
export const getCourse = async (id) => {
    const response = await api.get(`learning/courses/${id}/`)

    return response.data
}

// Create a course
export const createCourse = async (courseData) => {
    const response = await api.post('learning/courses/', courseData)

    return response.data
}

// Update a course
export const updateCourse = async (id, courseData) => {
    const response = await api.patch(
        `learning/courses/${id}/`,
        courseData
    )

    return response.data
}

// Delete a course
export const deleteCourse = async (id) => {
    const response = await api.delete(`learning/courses/${id}/`)

    return response.data
}
