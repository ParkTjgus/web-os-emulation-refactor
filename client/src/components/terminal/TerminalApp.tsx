import { useEffect, useMemo, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { WindowApplication } from '@/types/window';
import { useFetch } from '@/hooks/common/useFetch';
import { createCommandHandlers } from '@/utils/terminalCommands';
import { createPolling } from '@/utils/polling';
import { ApiFn, ExecuteFn } from '@/types/fetch';

export function TerminalApp({ width, height }: WindowApplication) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const currentLineRef = useRef<string>('');
  const cursorPositionRef = useRef<number>(0);
  const commandHistoryRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) {
      return;
    }

    const term = new XTerm({
      cursorBlink: true,
      fontSize: 16,
      fontWeight: 'bold',
      fontFamily: '"Cascadia Code", "Courier New", monospace',
      lineHeight: 1.2,
      theme: {
        background: '#000000',
        foreground: '#60a5fa',
        cursor: '#60a5fa',
        black: '#000000',
        red: '#ff0000',
        green: '#00ff00',
        yellow: '#ffff00',
        blue: '#0000ff',
        magenta: '#ff00ff',
        cyan: '#00ffff',
        white: '#ffffff',
        brightBlack: '#666666',
        brightRed: '#ff6666',
        brightGreen: '#66ff66',
        brightYellow: '#ffff66',
        brightBlue: '#6666ff',
        brightMagenta: '#ff66ff',
        brightCyan: '#66ffff',
        brightWhite: '#ffffff',
      },
      cols: 80,
      rows: 24,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.loadAddon(new WebLinksAddon());

    term.open(terminalRef.current);

    setTimeout(() => {
      fitAddon.fit();
      term.scrollToBottom();
    }, 0);

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln('\x1b[38;2;96;165;240mWebOS Terminal v1.0.0\x1b[0m');
    term.writeln('\x1b[38;2;96;165;240mType "help" for available commands\x1b[0m');
    term.writeln('');
    writePrompt(term);

    term.onData((data) => {
      void handleTerminalInput(term, data);
    });

    const handleResize = () => {
      fitAddon.fit();
      term.scrollToBottom();
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit();
      term.scrollToBottom();
    });

    if (terminalRef.current) {
      resizeObserver.observe(terminalRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect(); 
      term.dispose(); 
      xtermRef.current = null;
    };
  }, []);

  const writePrompt = (term: XTerm) => {
    term.write('\r\n\x1b[1;38;2;96;165;250m$\x1b[0m ');
  };

  const redrawLine = (term: XTerm) => {
    const line = currentLineRef.current;
    const cursorPos = cursorPositionRef.current;

    term.write('\r\x1b[K'); 
    term.write('\x1b[1;38;2;96;165;250m$\x1b[0m ');
    term.write(line); 

    const moveBack = line.length - cursorPos;

    if (moveBack > 0) {
      term.write(`\x1b[${moveBack}D`);
    }
  };

  const handleTerminalInput = async (term: XTerm, data: string) => {
    const code = data.charCodeAt(0);

    switch (code) {
      case 13: // Enter key
        {
          const command = currentLineRef.current.trim();

          if (command) {
            commandHistoryRef.current.push(command);
            historyIndexRef.current = commandHistoryRef.current.length;
            term.write('\r\n');
            await executeCommand(term, command);
          } else {
            writePrompt(term);
          }

          currentLineRef.current = '';
          cursorPositionRef.current = 0;
        }
        break;

      case 127: // Backspace
        {
          const cursorPos = cursorPositionRef.current;

          if (cursorPos > 0) {
            const line = currentLineRef.current;
            currentLineRef.current =
              line.slice(0, cursorPos - 1) + line.slice(cursorPos);
            cursorPositionRef.current--;

            term.write('\b\x1b[P');
          }
        }
        break;

      case 27:
        if (data === '\x1b[A') {
          if (historyIndexRef.current > 0) {
            historyIndexRef.current--;
            currentLineRef.current = commandHistoryRef.current[historyIndexRef.current];
            cursorPositionRef.current = currentLineRef.current.length;
            redrawLine(term);
          }
        } else if (data === '\x1b[B') {
          if (historyIndexRef.current < commandHistoryRef.current.length - 1) {
            historyIndexRef.current++;
            currentLineRef.current = commandHistoryRef.current[historyIndexRef.current];
            cursorPositionRef.current = currentLineRef.current.length;
            redrawLine(term);
          } else if (historyIndexRef.current === commandHistoryRef.current.length - 1) {
            historyIndexRef.current = commandHistoryRef.current.length;
            currentLineRef.current = '';
            cursorPositionRef.current = 0;
            redrawLine(term);
          }
        } else if (data === '\x1b[C') {
          if (cursorPositionRef.current < currentLineRef.current.length) {
            cursorPositionRef.current++;
            term.write('\x1b[C');
          }
        } else if (data === '\x1b[D') {
          if (cursorPositionRef.current > 0) {
            cursorPositionRef.current--;
            term.write('\x1b[D');
          }
        }

        break;

      default:
        if (code >= 32 && code < 127) {
          const line = currentLineRef.current;
          const cursorPos = cursorPositionRef.current;
          const restOfLine = line.slice(cursorPos);

          currentLineRef.current = line.slice(0, cursorPos) + data + restOfLine;
          cursorPositionRef.current++;

          if (cursorPos < line.length) {
            term.write('\x1b[@');
            term.write(data);
          } else {
            term.write(data);
          }
        }

        break;
    }
  };

  const { execute } = useFetch();
  const pollingHelpers = useMemo(
    () => ({
      createPolling: <T, P = unknown>(
        apiFn: ApiFn<T, P>,
        condition: (data: T) => boolean,
        onUpdate?: (data: T) => void,
        onError?: (error: Error) => void,
      ) => {
        return createPolling<T, P>({
          execute: execute as ExecuteFn,
          apiFn,
          condition,
          onUpdate,
          onError,
        });
      },
    }),
    [execute],
  );

  const commandHandlers = useMemo(
    () => createCommandHandlers(execute as ExecuteFn, pollingHelpers),
    [execute, pollingHelpers],
  );

  const executeCommand = async (term: XTerm, input: string) => {
    try {
      const [command, ...args] = input.split(' ');

      if (!command) {
        return;
      }

      const handler = commandHandlers[command];

      if (handler) {
        await handler(term, args);
      } else {
        term.writeln(`\x1b[1;31m해당 명령어는 없습니다: ${command}\x1b[0m`);
      }
    } catch (error) {
      term.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
    }

    writePrompt(term);
  };

  return <div ref={terminalRef} style={{ padding: '0px', width: `${width}px`, height: `${height}px` }} />;
}
