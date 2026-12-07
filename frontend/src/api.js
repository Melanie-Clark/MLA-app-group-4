import axios from 'axios';

function getUrl() {
    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
    } else {
        return `http://localhost:5300`;
    }
}

const baseURL = getUrl();

function getAnalyticsUrl() {
    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5050.app.github.dev`;
    } else {
        return `http://localhost:5050`;
    }
}

// The analytics service only answers requests carrying the token issued at login
const authHeaders = () => {
    const token = sessionStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const analyticsApi = axios.create({
    baseURL: getAnalyticsUrl()
});

const api = axios.create({
    baseURL
});

export const logActivity = payload => api.post(`/exercises/add`, payload);
export const getRecentExercises = username => api.get('/exercises', {
    params: { username },
});
export const getWeeklyExercises = (username, start, end) => api.get('/exercises/weekly', {
    params: { username, start, end },
});
export const getActivityBreakdown = username => api.get('/exercises/breakdown', {
    params: { username },
});

// Totals per exercise type for the logged-in user (identified by the token) between two YYYY-MM-DD dates
export const getWeeklyStats = (start, end) => analyticsApi.get('/stats/weekly/', {
    params: { start, end },
    headers: authHeaders(),
});
