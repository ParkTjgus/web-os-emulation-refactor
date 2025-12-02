import { ComponentType } from 'react';
import { WindowApplication } from '@/types/window';
import { TerminalApp } from '@/components/terminal/TerminalApp';

const componentMap: Record<string, ComponentType<WindowApplication>> = {
  terminal: TerminalApp,
};

/**
 * appName 기반으로 React Component를 동적으로 생성하여 반환하는 함수
 * @param appName 애플리케이션 식별자
 * @returns 해당하는 React Component
 */
export const getContentComponent = (appName: string): ComponentType<WindowApplication> => {
  return componentMap[appName.toLowerCase()] || TerminalApp;
};
