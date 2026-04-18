import { fetchWithAuth } from './api';

export const checkEligibility = async (driveId: number) => {
    const response = await fetchWithAuth(`/drives/${driveId}/check-eligibility`);
    return response.json();
};

export const getEligibleStudents = async (driveId: number) => {
    const response = await fetchWithAuth(`/drives/${driveId}/eligible-students`);
    return response.json();
};
