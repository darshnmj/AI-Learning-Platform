// Our backend already provides two analytics endpoints. We'll use them to display the user's learning progress and assessment performance on the Dashboard.
import api from '../../services/api'

export const getLearningOverview = async () => {
    const response = await api.get('analytics/learning-overview/')

    return response.data
}

export const getAssessmentPerformance = async () => {
    const response = await api.get('analytics/assessment-performance/')

    return response.data
}
