import axios from 'axios';

function getUrl() {
    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
    } else {
        return `http://localhost:5300`;
    }
}

const baseURL = getUrl();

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
