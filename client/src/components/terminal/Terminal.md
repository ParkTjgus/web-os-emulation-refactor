Terminal.tsx를 이해하기 위한 배경지식을 정리한다.

# xterm.js

xterm.js는 터미널 화면을 웹에 띄우는 핵심 엔진 역할을 하며, 실제 동작(입력 처리, 백엔드 통신, 파일 시스템 연동)은 개발자가 직접 구현해야 합니다. VS Code와 같은 실제 서비스에서 사용됩니다.

```jsx
import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const WebTerminal = () => {
  const terminalRef = useRef(null);
  const term = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      term.current = new Terminal({
        // 터미널 테마 및 옵션 설정
        fontSize: 14,
        fontFamily: 'monospace',
        theme: {
          background: '#000000',
          foreground: '#FFFFFF',
          cursor: '#FFFFFF',
        },
      });

      const fitAddon = new FitAddon();
      // FitAddon: 터미널의 크기를 해당 터미널이 포함된 컨테이너 요소의 크기에 맞게 자동으로 조정해주는 기능
      term.current.loadAddon(fitAddon);
      term.current.open(terminalRef.current);
      fitAddon.fit();

      // 예시: 터미널에 텍스트 쓰기
      term.current.writeln('Welcome to xterm.js!');
      term.current.writeln('This is a web-based terminal emulator.');
      term.current.write('$ ');

      // 예시: 사용자 입력 처리 (실제로는 백엔드와 통신)
      term.current.onData((data) => {
        // 사용자가 입력한 데이터를 터미널에 다시 출력
        term.current.write(data);

        // 엔터 키 입력 시 (예시)
        if (data === '\r') {
          term.current.writeln(''); // 새 줄로 이동
          term.current.writeln('You pressed Enter!');
          term.current.write('$ ');
        }
      });

      // 윈도우 리사이즈 시 터미널 크기 조절
      const handleResize = () => {
        fitAddon.fit();
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        term.current.dispose();
      };
    }
  }, []);

  return <div ref={terminalRef} style={{ width: '100%', height: '500px' }} />;
};

export default WebTerminal;
```

xterm.js 인스턴스를 생성할 때 옵션을 통해 스크롤백(history) 라인 수를 설정할 수 있습니다. 기본값은 1000줄입니다.

```js
const term = new Terminal({
  scrollback: 5000, // 히스토리(스크롤백) 라인 수를 5000으로 설정
});
```

# ASCII Code

ASCII (American Standard Code for Information Interchange) 코드는 텍스트를 컴퓨터에서 표현하기 위한 표준 문자 인코딩 방식입니다. 각 문자에 고유한 숫자 값을 할당하여 컴퓨터가 문자를 저장하고 처리할 수 있도록 합니다. 예를 들어, 대문자 'A'는 65, 소문자 'a'는 97, 숫자 '0'은 48에 해당합니다.

[아스키코드 테이블](https://i.namu.wiki/i/lgB97anj5uRPcutsO-4hmIUgSGdgu1vvWFhg83IUQAMQ8_zOxf8JEcvcXVdrJITMkaiukIoxGC3XVGz8ab3dq8lGq8t2NeXik3AinbiyLdtaks0TXMzVEuvfy6fZR9E3uKt2n-gasU9hX_iViI5MEQ.gif)

# ANSI Escape Sequences

ANSI Escape Sequences는 텍스트 터미널에서 텍스트의 색상, 스타일(굵게, 밑줄 등), 커서 위치 등을 제어하는 데 사용되는 특수한 문자열 시퀀스입니다. 이 시퀀스는 `ESC` (ASCII 27) 문자로 시작하며, 터미널이 이를 일반 텍스트가 아닌 명령으로 해석하게 합니다. 이를 통해 터미널에 출력되는 텍스트를 동적으로 꾸미거나 터미널 화면을 조작할 수 있습니다. 예를 들어, `\x1b[31m`은 텍스트 색상을 빨간색으로 변경하고, `\x1b[0m`은 모든 스타일을 초기화합니다.

[escape sequences in gist](https://gist.github.com/fnky/458719343aabd01cfb17a3a4f7296797)

# ResizeObserver

`ResizeObserver`는 요소의 콘텐츠 또는 테두리 상자의 크기 변경을 감지할 수 있는 Web API입니다. `window` 객체의 `resize` 이벤트와 달리, `ResizeObserver`는 특정 요소의 크기 변경만을 관찰하며, `iframe` 내부의 요소나 CSS `transform`에 의한 크기 변경도 감지할 수 있습니다. 이를 통해 요소의 크기가 동적으로 변경될 때마다 특정 작업을 수행할 수 있습니다.

https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver

## 📌 PR 내용

---

- 바탕화면, 터미널, 윈도우매니저 연결

## 📝 코드 요약

---

- `pages/MainPage.tsx` : Desktop에서 기존 설계대로 pages 디렉토리 내부에서는 필요 컴포넌트를 불러와서 페이지UI를 그리는 역할만 하도록 변경
- `components/desktop/Desktop.tsx` : 기존에 pages 디렉토리에 있던 Desktop 컴포넌트를 desktop 디렉토리로 이동 + handleIconDoubleClick에 createWindow 함수 연결
- `components/terminal/TerminalApp.tsx` : Desktop 컴포넌트에서 Terminal이라는 lucide-react icon을 import하는 코드로 인해서 Terminal.tsx import 불가로 인해 TerminalApp.tsx로 파일 및 함수명 변경 + 반환하는 요소에 style코드 내부에 width, height을 windows 객체 내부에 존재하는 width,height 값을 받아서 크기를 동적으로 할당하도록 props 추가
- `store/windowStore.ts` : 기존 전역으로 관리하던 windows 객체를 배열로 변경
- `components/WindowManager.tsx` : windows 배열에 있는 window 객체들을 .map으로 화면에 출력, 출력 시 x,y값을 이용한 위치 할당/ width, height값을 이용한 크기 할당, zIndex값을 이용해 z-index 할당

## 💌 해결 이슈

---

- Resolved : #65

## 📸 스크린샷 (선택)

---
