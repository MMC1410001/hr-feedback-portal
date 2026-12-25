import { auth } from '../config/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

export const getFirebaseToken = async () => {
  if (auth.currentUser) {
    return await auth.currentUser.getIdToken();
  }
  throw new Error('No authenticated user');
};

export const transcribeAudio = async (audioFile, title, agenda, participants, organizationName, geography) => {
  const token = await getFirebaseToken();
  const formData = new FormData();
  formData.append('audio_file', audioFile);
  formData.append('title', title || '');
  formData.append('agenda', agenda || '');
  formData.append('organisation_name', organizationName || '');
  formData.append('geography', geography || '');

  if (participants && participants.length > 0) {
    participants.forEach((participant) => {
      formData.append('participants', participant);
    });
  } else {
    formData.append('participants', '');
  }

  const response = await fetch(`${API_BASE_URL}/transcribe`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to transcribe audio: ${response.statusText}`);
  }

  return await response.json();
};

export const getTranscriptById = async (mongoId) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/transcript/${mongoId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch transcript: ${response.statusText}`);
  }

  return await response.json();
};

export const getAllTranscripts = async () => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/transcripts/all`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API Error Response:', errorText);
    throw new Error(`Failed to fetch transcripts: ${response.statusText}`);
  }

  try {
    return await response.json();
  } catch (jsonError) {
    const responseText = await response.text();
    console.error('JSON Parse Error:', jsonError);
    console.error('Response Text:', responseText);
    throw new Error('Failed to parse transcripts response. The backend returned invalid JSON.');
  }
};

export const sendEmail = async (mongoId, recipients, subject, htmlContent) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/send-email`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      mongo_id: mongoId,
      recipients,
      subject,
      html_content: htmlContent,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to send email: ${response.statusText}`);
  }

  return await response.json();
};

export const verifyUserRole = async (email) => {
  const encodedEmail = encodeURIComponent(email);
  const response = await fetch(`${API_BASE_URL}/test/user-role/${encodedEmail}`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to verify user role: ${response.statusText}`);
  }

  return await response.json();
};

export const getAllUsers = async () => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/users/all`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${response.statusText}`);
  }

  return await response.json();
};

export const addUser = async (email, role) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/users/create`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      role,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to add user: ${response.statusText}`);
  }

  return await response.json();
};

export const updateUserRole = async (email, newRole) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/users/${email}/role`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      role: newRole,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update user role: ${response.statusText}`);
  }

  return await response.json();
};

export const deleteUser = async (email) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/users/${email}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete user: ${response.statusText}`);
  }

  return await response.json();
};

export const uploadImages = async (meetingId, imageFiles) => {
  const token = await getFirebaseToken();
  const formData = new FormData();

  imageFiles.forEach((file) => {
    formData.append('image_files', file);
  });

  const response = await fetch(`${API_BASE_URL}/recording/${meetingId}/upload-images`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Failed to upload images: ${response.statusText}`);
  }

  return await response.json();
};

export const deleteImage = async (meetingId, imageUrl) => {
  const token = await getFirebaseToken();
  const encodedImageUrl = encodeURIComponent(imageUrl);
  const response = await fetch(`${API_BASE_URL}/recording/${meetingId}/image?image_url=${encodedImageUrl}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete image: ${response.statusText}`);
  }

  return await response.json();
};

export const getAllMinutes = async () => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/minutes/all`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch minutes: ${response.statusText}`);
  }

  return await response.json();
};

export const addMinutes = async (minutes, description) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/minutes/add`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      minutes: parseInt(minutes),
      description,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to add minutes: ${response.statusText}`);
  }

  return await response.json();
};

export const submitFeedback = async (meetingId, component, vote, feedback = null) => {
  const token = await getFirebaseToken();
  const body = {
    component,
    vote,
  };

  if (feedback) {
    body.feedback = feedback;
  }

  const response = await fetch(`${API_BASE_URL}/meetings/${meetingId}/feedback`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit feedback: ${response.statusText}`);
  }

  return await response.json();
};

export const getUserFeedback = async (meetingId) => {
  const token = await getFirebaseToken();
  const response = await fetch(`${API_BASE_URL}/meetings/${meetingId}/feedback/my`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch user feedback: ${response.statusText}`);
  }

  return await response.json();
};
