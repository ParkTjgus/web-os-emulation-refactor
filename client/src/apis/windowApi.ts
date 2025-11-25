import { ApiFn } from '@/types/fetch';
import { WindowCloseResponse, WindowListResponse, WindowOpenResponse } from '@/types/response';
import { objectToQueryString } from '@/utils/objectToQueryString';
import { API_BASE_URL } from '@/constants/constants';
import { windowDto } from '@/types/response';
import { userName } from '@/constants/constants';

export const windowOpenAPI: ApiFn<WindowOpenResponse, { username: string; windows: windowDto[] }> = async (params) => {
  const response = await fetch(`${API_BASE_URL}/windows`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  return response;
};

export const windowListAPI: ApiFn<WindowListResponse> = async () => {
  const response = await fetch(`${API_BASE_URL}/windows?username=${userName}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return response;
};

export const windowUpdateAPI: ApiFn<
  { status: number; message: string; timestamp: string },
  {
    username: string;
    windowId: string;
    sessionId?: string;
    position?: { x: number; y: number };
    size?: { width: number; height: number };
    zIndex?: number;
    isMinimized?: boolean;
    isMaximized?: boolean;
  }
> = async (params) => {
  const response = await fetch(`${API_BASE_URL}/windows`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  return response;
};

export const windowCloseAPI: ApiFn<WindowCloseResponse, { windowId: string; username: string }> = async (params) => {
  const queryString = objectToQueryString(params || {});

  const response = await fetch(`${API_BASE_URL}/windows${queryString}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });

  return response;
};
