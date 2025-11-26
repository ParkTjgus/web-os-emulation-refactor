import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import '@xterm/xterm/css/xterm.css';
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

  const writePrompt = (term: XTerm) => {
    term.write('\r\n\x1b[1;38;2;96;165;250m$\x1b[0m ');
  };

  const redrawLine = useCallback((term: XTerm) => {
    const line = currentLineRef.current;
    const cursorPos = cursorPositionRef.current;

    // 현재 줄을 완전히 지우고 다시 그리기
    term.write('\r\x1b[K'); // 커서를 줄 시작으로 이동하고 줄 끝까지 지우기
    term.write('\x1b[1;38;2;96;165;250m$\x1b[0m '); // 프롬프트 다시 그리기
    term.write(line); // 전체 라인 다시 그리기

    // 커서를 올바른 위치로 이동
    const moveBack = line.length - cursorPos;

    if (moveBack > 0) {
      term.write(`\x1b[${moveBack}D`); // 커서를 왼쪽으로 이동
    }
  }, []);

  const executeCommand = useCallback(
    async (term: XTerm, input: string) => {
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
    },
    [commandHandlers, writePrompt],
  );

  const handleTerminalInput = useCallback(
    async (term: XTerm, data: string) => {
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
            const line = currentLineRef.current;
            const cursorPos = cursorPositionRef.current;

            if (cursorPos > 0) {
              // 커서 위치의 앞 문자 삭제
              currentLineRef.current = line.slice(0, cursorPos - 1) + line.slice(cursorPos);
              cursorPositionRef.current--;
              redrawLine(term);
            }
          }
          break;

        case 27: // Escape sequences (arrow keys)
          if (data === '\x1b[A') {
            // Up arrow - 이전 명령
            if (historyIndexRef.current > 0) {
              historyIndexRef.current--;
              currentLineRef.current = commandHistoryRef.current[historyIndexRef.current];
              cursorPositionRef.current = currentLineRef.current.length;
              redrawLine(term);
            }
          } else if (data === '\x1b[B') {
            // Down arrow - 다음 명령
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
            // Right arrow - 커서 오른쪽 이동
            if (cursorPositionRef.current < currentLineRef.current.length) {
              cursorPositionRef.current++;
              term.write('\x1b[C');
            }
          } else if (data === '\x1b[D') {
            // Left arrow - 커서 왼쪽 이동
            if (cursorPositionRef.current > 0) {
              cursorPositionRef.current--;
              term.write('\x1b[D');
            }
          }

          break;

        default:
          // Printable characters
          if (code >= 32 && code < 127) {
            const line = currentLineRef.current;
            const cursorPos = cursorPositionRef.current;

            // 커서 위치에 문자 삽입
            currentLineRef.current = line.slice(0, cursorPos) + data + line.slice(cursorPos);
            cursorPositionRef.current++;
            redrawLine(term);
          }

          break;
      }
    },
    [executeCommand, writePrompt, redrawLine],
  );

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

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // 터미널 DOM이 완전히 렌더링될 때까지 대기 후 fit 실행
    const fitTerminal = () => {
      if (!terminalRef.current) return;

      const rect = terminalRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        try {
          fitAddon.fit();
          term.scrollToBottom();
        } catch (error) {
          console.error('[Terminal] Error fitting terminal:', error);
        }
      }
    };

    // 여러 단계로 fit 시도
    requestAnimationFrame(() => {
      setTimeout(fitTerminal, 0);
    });

    term.writeln('\x1b[38;2;96;165;240mWebOS Terminal v1.0.0\x1b[0m');
    term.writeln('\x1b[38;2;96;165;240mType "help" for available commands\x1b[0m');
    term.writeln('');
    writePrompt(term);

    term.onData((data) => {
      void handleTerminalInput(term, data);
    });

    const handleResize = () => {
      if (!terminalRef.current) return;

      const rect = terminalRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        try {
          fitAddon.fit();
          term.scrollToBottom();
        } catch (error) {
          console.error('[Terminal] Error on resize:', error);
        }
      }
    };
    window.addEventListener('resize', handleResize);

    // ResizeObserver를 사용하여 터미널 컨테이너 크기 변화 감지
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          try {
            fitAddon.fit();
            term.scrollToBottom();
          } catch (error) {
            console.error('[Terminal] Error on ResizeObserver:', error);
          }
        }
      }
    });

    if (terminalRef.current) {
      resizeObserver.observe(terminalRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect(); // Unobserves all observed Element targets of a particular observer.
      term.dispose(); // xterm 객체 메모리 해제
      xtermRef.current = null;
    };
  }, [handleTerminalInput]);

  return <div ref={terminalRef} style={{ padding: '0px', width: `${width}px`, height: `${height}px` }} />;
}
