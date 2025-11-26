import type { SystemStatusResponse, WindowListResponse } from '@/types/response';

/**
 * 시스템 상태를 터미널에 포맷팅하여 표시
 * @param status 시스템 상태
 * @returns 포맷팅된 시스템 상태
 */
export const formatSystemStatus = (status: SystemStatusResponse): string => {
  const lines = [
    '\x1b[1;36m=== System Status ===\x1b[0m',
    `\x1b[1;33mBooted:\x1b[0m ${status.isBooted ? '\x1b[1;32mYes\x1b[0m' : '\x1b[1;31mNo\x1b[0m'}`,
    `\x1b[1;33mFile System:\x1b[0m ${status.isFileSystemMounted ? '\x1b[1;32mMounted\x1b[0m' : '\x1b[1;31mNot Mounted\x1b[0m'}`,
    `\x1b[1;33mNetwork:\x1b[0m ${status.isNetworkOnline ? '\x1b[1;32mOnline\x1b[0m' : '\x1b[1;31mOffline\x1b[0m'}`,
    `\x1b[1;33mUser Session:\x1b[0m ${status.isUserSessionActive ? '\x1b[1;32mActive\x1b[0m' : '\x1b[1;31mInactive\x1b[0m'}`,
    `\x1b[1;33mActive Processes:\x1b[0m \x1b[1;37m${status.activeProcesses}\x1b[0m`,
    `\x1b[1;33mActive Windows:\x1b[0m \x1b[1;37m${status.activeWindows}\x1b[0m`,
    `\x1b[1;33mLast Event:\x1b[0m \x1b[1;37m${status.lastEvent}\x1b[0m`,
  ];

  if (status.version) {
    lines.push(`\x1b[1;33mVersion:\x1b[0m \x1b[1;37m${status.version}\x1b[0m`);
  }

  return lines.join('\n');
};

/**
 * 윈도우 목록을 터미널에 포맷팅하여 표시
 * @param data 윈도우 목록 응답 데이터
 * @returns 포맷팅된 윈도우 목록 문자열 배열 (줄 단위)
 */
export const formatWindowList = (apiResult: WindowListResponse): string[] => {
  const { username, windows } = apiResult.data;
  const lines: string[] = [];

  // ANSI Escape Codes (색상 및 스타일)
  const COLOR_TITLE = '\x1b[1;36m'; // Bold Cyan
  const COLOR_HEADER = '\x1b[1;33m'; // Bold Yellow
  const COLOR_RESET = '\x1b[0m';
  const COLOR_ID = '\x1b[1;37m'; // Bold White
  const COLOR_TYPE = '\x1b[35m'; // Magenta
  const COLOR_STATUS_TRUE = '\x1b[1;32m'; // Bold Green
  const COLOR_STATUS_FALSE = '\x1b[1;31m'; // Bold Red

  // 1. 사용자 정보 헤더
  lines.push(`${COLOR_TITLE}=== Window List for User ${username} ===${COLOR_RESET}`);
  lines.push(''); // 공백 줄 추가

  if (windows.length === 0) {
    lines.push(`${COLOR_HEADER}No active windows found.${COLOR_RESET}`);

    return lines;
  }

  // 2. 테이블 헤더 정의 (각 열의 최소 너비를 설정)
  const headers = [
    { name: 'ID', width: 4, align: 'R' },
    { name: 'TYPE', width: 10, align: 'L' },
    { name: 'POS (X,Y)', width: 15, align: 'L' },
    { name: 'SIZE (W x H)', width: 18, align: 'L' },
    { name: 'MIN', width: 5, align: 'L' },
    { name: 'MAX', width: 5, align: 'L' },
    { name: 'Z-IDX', width: 7, align: 'R' },
  ];

  // 헤더 출력
  const headerLine = headers
    .map((h) => {
      // 너비 맞춤 함수
      const pad = h.align === 'R' ? String.prototype.padStart : String.prototype.padEnd;

      return pad.call(h.name, h.width, ' ');
    })
    .join(' | ');

  lines.push(`${COLOR_HEADER}${headerLine}${COLOR_RESET}`);

  // 구분선
  lines.push('-'.repeat(headerLine.length + (headers.length - 1) * 3)); // 구분선 길이 조정

  // 3. 윈도우 목록 데이터 출력
  windows.forEach((win) => {
    const minStatus = win.isMinimized ? `${COLOR_STATUS_TRUE}Y` : `${COLOR_STATUS_FALSE}N`;
    const maxStatus = win.isMaximized ? `${COLOR_STATUS_TRUE}Y` : `${COLOR_STATUS_FALSE}N`;

    const rowData = [
      { value: win.id.toString(), width: 4, color: COLOR_ID, align: 'R' },
      { value: win.type, width: 10, color: COLOR_TYPE, align: 'L' },
      { value: `(${win.position.x}, ${win.position.y})`, width: 15, color: COLOR_RESET, align: 'L' },
      { value: `${win.size.width} x ${win.size.height}`, width: 18, color: COLOR_RESET, align: 'L' },
      { value: minStatus, width: 5, color: COLOR_RESET, align: 'L' },
      { value: maxStatus, width: 5, color: COLOR_RESET, align: 'L' },
      { value: win.zIndex?.toString() ?? '0', width: 7, color: COLOR_ID, align: 'R' },
    ];

    const dataLine = rowData
      .map((d, index) => {
        const pad = headers[index].align === 'R' ? String.prototype.padStart : String.prototype.padEnd;

        // 값에 색상 코드와 리셋 코드를 포함하여 출력
        return `${d.color}${pad.call(d.value, d.width + (d.value.length - d.value.toString().length), ' ')}${COLOR_RESET}`;
      })
      .join(' | ');

    lines.push(dataLine);
  });

  return lines;
};
