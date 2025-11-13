export interface SystemCommandResponse {
	status: number;
	message: string;
	timestamp: Date;
}

export interface SystemStatusResponse {
	isBooted: boolean;
	isFileSystemMounted: boolean;
	isNetworkOnline: boolean;
	isUserSessionActive: boolean;
	activeProcesses: number;
	activeWindows: number;
	lastEvent: string;
	version: string;
}

export interface SyscallResponse {
	output: string;
}
