import { ApiFn } from '@/types/fetch';
import { SyscallRequest } from '@/types/request';
import { SyscallResponse, SystemCommandResponse, SystemStatusResponse } from '@/types/response';
import { API_BASE_URL } from '@/constants/constants';

export const bootSystemAPI: ApiFn<SystemCommandResponse> = async () => {
  const response = await fetch(`${API_BASE_URL}/system/boot`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  return response;
};

export const shutdownSystemAPI: ApiFn<SystemCommandResponse, { username?: string }> = async (params) => {
  const response = await fetch(`${API_BASE_URL}/system/shutdown`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username: params?.username }),
  });

  return response;
};

export const restartSystemAPI: ApiFn<SystemCommandResponse, { username?: string }> = async (params) => {
  const response = await fetch(`${API_BASE_URL}/system/restart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username: params?.username }),
  });

  return response;
};

export const getSystemStatusAPI: ApiFn<SystemStatusResponse> = async () => {
  const response = await fetch(`${API_BASE_URL}/system/status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  return response;
};

export const executeSyscallAPI: ApiFn<SyscallResponse, SyscallRequest> = async (params) => {
  // sessionId 가져오기
  const { useSessionStore } = await import('@/store/sessionStore');
  const sessionId = useSessionStore.getState().sessionId;

  const response = await fetch(`${API_BASE_URL}/syscall`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      command: params?.command || '',
      data: params?.data,
      sessionId, // sessionId 추가
    }),
  });

  return response;
};
