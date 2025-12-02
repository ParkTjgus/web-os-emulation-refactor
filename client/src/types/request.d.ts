export interface SyscallRequest {
  command: string;
  data?: string;
}

export interface SystemCommandParams {
  id?: string;
  username?: string;
}
