import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const API_URL = configuredApiUrl.endsWith('/') ? configuredApiUrl.slice(0, -1) : configuredApiUrl;

export const irrigationService = {
  generateSchedule: async (user, formData) => {
    if (!user || typeof user.getIdToken !== 'function') {
      throw new Error('Please sign in again to generate an irrigation schedule.');
    }

    try {
      const idToken = await user.getIdToken();
      const response = await axios.post(
        API_URL + '/generate-schedule',
        { formData },
        { headers: { Authorization: 'Bearer ' + idToken } },
      );
      return response.data.schedule;
    } catch (error) {
      console.error('Error in irrigationService:', error);
      throw new Error(error.response?.data?.error || error.message || 'Failed to generate schedule');
    }
  },
};
