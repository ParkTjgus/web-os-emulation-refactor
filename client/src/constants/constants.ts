export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

//console.log('🔧 API Base URL:', API_BASE_URL);

export const userId = 'user1'; // TODO: 실제 사용자 ID 가져오는 로직
export const userName = 'user1'; // TODO: 실제 사용자 ID 가져오는 로직

// sse client가 연결할 url
export const sseUrl = `${API_BASE_URL}/system/gui/stream?userName=${userName}`;
