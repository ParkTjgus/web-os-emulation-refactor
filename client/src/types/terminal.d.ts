import type { Terminal as XTerm } from '@xterm/xterm';

export type CommandHandler = (term?: XTerm, args?: string[]) => Promise<void> | void;

export type CommandMap = {
  [key: string]: CommandHandler;
};
