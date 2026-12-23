
import api from '../../services/api'

// Get learning overview analytics
export const getLearningOverview = async () => {
    const response = await api.get('analytics/learning-overview/')
    return response.data
}

// Get assessment performance analytics
export const getAssessmentPerformance = async () => {
    const response = await api.get('analytics/assessment-performance/')
    return response.data
}
