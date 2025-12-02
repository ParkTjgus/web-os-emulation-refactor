import { CommandMap } from '@/types/terminal';
import { ExecuteFn } from '@/types/fetch';
import type { PollingHelpers } from '@/types/polling';
import { handleSyscallCommand } from './handle/handleSyscallCommand';
import {
  handleSystemBootCommand,
  handleSystemRestartCommand,
  handleSystemShutdownCommand,
  handleSystemStatusCommand,
} from './handle/handleSystemCommand';
import {
  handleWindowCloseCommand,
  handleWindowListCommand,
  handleWindowOpenCommand,
} from './handle/handleWindowCommand';
import { userName } from '@/constants/constants';

export const createCommandHandlers = (
  execute: ExecuteFn,
  pollingHelpers?: PollingHelpers,
  terminalId?: string,
): CommandMap => {
  return {
    '/system/status': async (term) => {
      await handleSystemStatusCommand(execute, term);
    },

    '/system/boot': async (term) => {
      await handleSystemBootCommand(execute, term, pollingHelpers);
    },

    '/system/shutdown': async (term, args) => {
      await handleSystemShutdownCommand(execute, term, args, pollingHelpers);
    },

    '/system/restart': async (term, args) => {
      await handleSystemRestartCommand(execute, term, args, pollingHelpers);
    },

    /* FileSystemHandler 명령어들 */
    cd: async (term, args) => {
      await handleSyscallCommand(term, execute, 'cd', args, terminalId);
    },
    pwd: async (term) => {
      await handleSyscallCommand(term, execute, 'pwd');
    },
    cat: async (term, args) => {
      await handleSyscallCommand(term, execute, 'cat', args);
    },
    ls: async (term, args) => {
      await handleSyscallCommand(term, execute, 'ls', args);
    },
    mkdir: async (term, args) => {
      await handleSyscallCommand(term, execute, 'mkdir', args);
    },
    rm: async (term, args) => {
      await handleSyscallCommand(term, execute, 'rm', args);
    },
    write: async (term, args) => {
      await handleSyscallCommand(term, execute, 'write', args);
    },
    exec: async (term, args) => {
      await handleSyscallCommand(term, execute, 'exec', args);
    },

    /* BuiltinCommandHandler 명령어들 */
    echo: async (term, args) => {
      await handleSyscallCommand(term, execute, 'echo', args);
    },
    date: async (term) => {
      await handleSyscallCommand(term, execute, 'date');
    },
    help: async (term) => {
      await handleSyscallCommand(term, execute, 'help');
    },
    uname: async (term) => {
      await handleSyscallCommand(term, execute, 'uname');
    },
    shutdown: async (term) => {
      await handleSyscallCommand(term, execute, 'shutdown');
    },
    clear: async (term) => {
      await handleSyscallCommand(term, execute, 'clear');
    },
    // window관련 터미널 명령 추가
    window_open: async (term, args) => {
      if (!term) {
        return;
      }

      if (!args) {
        term.writeln('\x1b[1;31mUsage: window_open <terminal|notepad|settings>\x1b[0m');

        return;
      }

      await handleWindowOpenCommand(execute, term, args);
    },
    window_list: async (term) => {
      await handleWindowListCommand(execute, term);
    },
    window_close: async (term, args) => {
      if (!term) {
        return;
      }

      if (!args) {
        term.writeln('\x1b[1;31mUsage: window_close <windowId> <username>\x1b[0m');

        return;
      }

      const windowId = String(args[0]);
      const username = userName;

      if (!windowId || !username) {
        term.writeln('\x1b[1;31mUsage: window_close <windowId> <username>\x1b[0m');

        return;
      }

      await handleWindowCloseCommand(execute, term, windowId, username);
    },
  };
};
