<div align="center">

![header](https://capsule-render.vercel.app/api?type=waving&color=0:4169E1,50:1E90FF,100:00BFFF&height=200&section=header&text=WebOS%20Emulator&fontSize=70&fontColor=ffffff&animation=twinkling&fontAlignY=40&desc=A%20Browser-Based%20Operating%20System&descAlignY=70&descAlign=60)

</div>

<div align="center">

> **웹 브라우저에서 동작하는 운영체제 시뮬레이터**  
> 터미널부터 GUI, 다양한 애플리케이션까지 포함하는 완전한 웹 OS 환경

</div>

## 🖥️ What is WebOS Emulator?

WebOS Emulator는 웹 브라우저에서 동작하는 운영체제를 구현하는 프로젝트입니다.  
터미널 명령어 실행, 파일 시스템 관리, 윈도우 매니저, 그리고 다양한 GUI 애플리케이션까지 포함하는 완전한 웹 OS 환경을 구축합니다.

> 프론트엔드는 UI 렌더링에 집중하고, 모든 로직과 상태 관리는 백엔드에서 처리합니다.

<div align="center">

<img src="https://i.pinimg.com/originals/d3/62/e2/d362e266417128a343ed074033586f9e.gif" alt="도트 이미지" width=980>

</div>

## 주요 특징

- **윈도우 매니저 MVP**: 기본 윈도우 관리 UI 컴포넌트
- **데스크톱 UI**: 바탕화면 인터페이스 및 데스크톱 바
- **데이터베이스 설계**: TypeORM 기반 엔티티 설계 (User, File, Window, Process, Application, SystemStatus)
- **시스템 상태 관리**: SystemStatus 서비스를 통한 시스템 상태 추적

<br>

## 팀원 소개

<table>
  <tbody>
    <tr>
      <td align="center"><b>J178</b></td>
      <td align="center"><b>J209</b></td>
      <td align="center"><b>J271</b></td>
      <td align="center"><b>J290</b></td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/openLeeWorld">
          <img src="https://avatars.githubusercontent.com/u/167273831?v=4" width="160px;" alt=""/><br />
          <b>이기필</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/tomass22">
          <img src="https://avatars.githubusercontent.com/u/99718084?v=4" width="160px;" alt=""/><br />
          <b>이정훈</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/cjy3458">
          <img src="https://avatars.githubusercontent.com/u/81355787?v=4" width="160px;" alt=""/><br />
          <b>최재영</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/mindaaaa">
          <img src="https://avatars.githubusercontent.com/u/147925385?v=4" width="160px;" alt=""/><br />
          <b>홍민정</b>
        </a>
      </td>
    </tr>
  </tbody>
</table>

---

## 🚀 Quick Start

### 사전 요구사항

- Node.js 18 이상
- Yarn 3 이상
- MySQL 8.0 이상

### 설치

```bash
# 루트 디렉토리에서 의존성 설치
yarn install
```

### 환경 변수 설정

서버 디렉토리에 `.env` 파일을 생성하고 다음 내용을 설정하세요.

```bash
# server/.env 파일 생성
cd server
cp env.example .env
```

`.env` 파일 내용

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=web_os_emulation
```

### 데이터베이스 설정

MySQL 데이터베이스를 생성하세요.

```sql
CREATE DATABASE web_os_emulation;
```

### 실행

**터미널 1 - 서버 실행:**

```bash
cd server
yarn start:dev
```

> [!NOTE]
> 서버는 배포 시 `${ALLOWED_ORIGINS}`(환경 변수로 설정 가능)에서 실행됩니다.

**터미널 2 - 클라이언트 실행:**

```bash
cd client
yarn dev
```

클라이언트는 `http://localhost:5173`(또는 Vite가 할당한 포트)에서 실행됩니다.

> [!NOTE]
> 배포 환경에서 API 서버와 통신하기 위해 클라이언트의 `.env` 파일에 `VITE_API_BASE_URL` 환경 변수를 설정하세요.
>
> ```env
> # client/.env
> VITE_API_BASE_URL=http://YOUR_PUBLIC_IP:3000
> ```

### 테스트

```bash
# 서버 테스트
cd server
yarn test

# 서버 테스트 (watch 모드)
yarn test:watch

# 서버 테스트 (커버리지)
yarn test:cov
```

---

## 프로젝트 구조

```bash
web-os-emulation/
├── client/                 # React + Vite 프론트엔드
│   ├── src/
│   │   ├── apis/          # API 호출 함수 (system, syscall 등)
│   │   ├── components/    # UI 컴포넌트
│   │   │   ├── commonComponents/  # 공통 컴포넌트 (Icon, WindowComponent)
│   │   │   ├── desktop/          # 데스크톱 관련 (Desktop, DesktopBar, WindowCard)
│   │   │   ├── terminal/         # 터미널 컴포넌트
│   │   │   └── windowManager/    # 윈도우 매니저
│   │   ├── hooks/         # 커스텀 훅 (useFetch, useInput)
│   │   ├── pages/         # 페이지 (MainPage)
│   │   ├── store/         # 상태 관리 (Zustand - windowStore)
│   │   ├── styles/        # 전역 스타일 (Tailwind CSS)
│   │   ├── types/         # TypeScript 타입 정의
│   │   └── utils/         # 유틸리티 함수 (polling, terminalCommands, getWindowIcon)
│   └── vite.config.ts
│
└── server/                # NestJS 백엔드
    ├── src/
    │   ├── entities/      # TypeORM 엔티티
    │   │   ├── User, File, Window
    │   │   ├── Process, Application
    │   │   └── SystemStatus
    │   ├── modules/       # NestJS 모듈
    │   │   ├── database/         # 데이터베이스 모듈
    │   │   ├── system/           # 시스템 상태 관리 (boot, shutdown, restart, status)
    │   │   ├── syscall/          # 시스템 콜 API (터미널 명령 실행)
    │   │   ├── system-command/   # 시스템 명령어 처리
    │   │   ├── fileSystem/       # 파일 시스템 관리
    │   │   ├── process/          # 프로세스 관리
    │   │   └── common/           # 공통 모듈 (로깅 등)
    │   ├── main.ts        # 애플리케이션 진입점
    │   └── app.module.ts  # 루트 모듈
    └── env.example        # 환경 변수 예시
```

---

## 🧙‍♂️ 개발 현황

**Phase 1 — 데이터베이스 설계, 시스템 테이블 생성 및 윈도우 매니저 및 UI 컴포넌트 구축**

| 작업 항목                                       | 상태    |
| ----------------------------------------------- | ------- |
| TypeORM 엔티티 설계 및 데이터베이스 테이블 생성 | ✔️ 완료 |
| 시스템 상태 관리 (SystemStatus) 서비스 구현     | ✔️ 완료 |
| 기본 윈도우 매니저 및 데스크톱 UI 컴포넌트 구축 | ✔️ 완료 |
| 터미널 컴포넌트 기본 구조 구현                  | ✔️ 완료 |

**Phase 2 — 백엔드 API 구현, 프론트엔드 연동 및 배포 환경 구성**

| 작업 항목                                       | 상태    |
| ----------------------------------------------- | ------- |
| Jest에 SWC 도입으로 테스트 성능 개선            | ✔️ 완료 |
| System/Syscall API 구현 (부팅, 종료, 재시작 등) | ✔️ 완료 |
| 클라우드 DB 연결 및 배포 환경 구성              | ✔️ 완료 |
| 환경 변수 기반 배포 환경 지원                   | ✔️ 완료 |
| 프론트엔드 폴링 API 연결 및 useFetch 훅 분리    | ✔️ 완료 |
| API 프론트엔드 연동 및 UI 개선                  | ✔️ 완료 |

---

## 현재 구현 상태

<details>
<summary><b>백엔드 (Backend)</b></summary>

### 📌 핵심 기능 요약

| 기능 영역         | 완료 내용                                                               |
| ----------------- | ----------------------------------------------------------------------- |
| 데이터베이스 설계 | User / File / Window / Process / Application / SystemStatus 엔티티 구축 |
| 시스템 상태 관리  | 상태 초기화, 부팅/네트워크/세션 관리, 커널 정보 추적                    |
| System API        | `/system/boot`, `/system/shutdown`, `/system/restart`, `/system/status` |
| Syscall API       | `/syscall` 터미널 명령 처리 (파일 시스템 8개 + 빌트인 6개 명령)         |
| 테스트 환경       | SWC 기반 Jest 고속 테스트 환경 (Unit / E2E)                             |
| 배포 구성         | Docker Compose, 클라우드 DB, 베스천 서버, Nginx, Health Check           |

### 세부 항목

#### 데이터베이스 설계

- TypeORM 기반 엔티티 정의
- User · File · Window · Process · Application · SystemStatus 테이블 구성

#### 시스템 상태 관리

- 시스템 상태 초기화 및 업데이트
- 네트워크/세션/마운트 상태 관리
- 커널 메타 정보 추적

#### System API

| 엔드포인트         | 설명             |
| ------------------ | ---------------- |
| `/system/boot`     | 시스템 부팅      |
| `/system/shutdown` | 시스템 종료      |
| `/system/restart`  | 시스템 재시작    |
| `/system/status`   | 시스템 상태 조회 |

#### Syscall API

- `/syscall` POST 요청으로 터미널 명령 실행
- **파일 시스템 명령어** (FileSystemHandler)

| 명령어                                                   | 설명                       |
| -------------------------------------------------------- | -------------------------- |
| `cd`, `pwd`, `cat`, `ls`, `mkdir`, `rm`, `write`, `exec` | 기본 파일 시스템 명령어    |
| 사용자별 디렉토리 관리                                   | `userFiles/` 디렉토리 구조 |
| 현재 디렉토리 상태 저장 및 복원                          | 세션 간 디렉토리 상태 유지 |

- **빌트인 명령어** (BuiltinCommandHandler)

| 명령어                                               | 설명               |
| ---------------------------------------------------- | ------------------ |
| `echo`, `shutdown`, `date`, `help`, `uname`, `clear` | 시스템 기본 명령어 |

- 명령어 전처리 및 파싱 로직 (write 명령어 특수 처리)

#### 테스트 환경 (Jest & SWC)

- 빠른 컴파일 속도
- Unit / E2E 환경 구성

#### 배포 환경

- Docker Compose 기반 컨테이너 배포
- 환경 변수 기반 설정 (`.env`)
- 클라우드 DB 연결 (Ncloud MySQL)
- 베스천 서버를 통한 안전한 서버 접근
- Nginx 기반 클라이언트 정적 파일 서빙
- Health Check 및 자동 재시작 설정

</details>

<details>
<summary><b>프론트엔드 (Frontend)</b></summary>

### 📌 핵심 기능 요약

| 기능 영역   | 완료 내용                                                             |
| ----------- | --------------------------------------------------------------------- |
| UI 컴포넌트 | WindowManager, TerminalApp(XTerm.js), Desktop, DesktopBar, WindowCard |
| 상태 관리   | windowStore (Zustand) 기반 윈도우 상태 관리                           |
| API 연동    | `api.ts`: System/Syscall API 5개 함수 구현, ENV 기반 URL 설정         |
| 커스텀 훅   | `useFetch` (로딩/에러 처리), `useInput`                               |
| 실시간 폴링 | `createPolling` 유틸 함수, 조건부 폴링, 자동 UI 업데이트              |
| UI 개선     | Tailwind CSS, 반응형 레이아웃                                         |

### 세부 항목

#### UI 컴포넌트

- **WindowManager**: 윈도우 관리 및 레이어링
- **TerminalApp**: XTerm.js 기반 터미널 컴포넌트 (명령어 실행 및 출력)
- **Desktop**: 메인 데스크톱 페이지
- **DesktopBar**: 하단 작업 표시줄
- **WindowCard**: 윈도우 카드 컴포넌트
- **Icon**: 아이콘 공통 컴포넌트
- **WindowComponent**: 윈도우 공통 컴포넌트
- **windowStore** (Zustand): 윈도우 상태 관리

#### API 통신

- `api.ts`: System API 및 Syscall API 호출 함수 구현

| 함수명               | 설명             |
| -------------------- | ---------------- |
| `bootSystemAPI`      | 시스템 부팅      |
| `shutdownSystemAPI`  | 시스템 종료      |
| `restartSystemAPI`   | 시스템 재시작    |
| `getSystemStatusAPI` | 시스템 상태 조회 |
| `executeSyscallAPI`  | 터미널 명령 실행 |

- 환경 변수(`VITE_API_BASE_URL`) 기반 API 베이스 URL 설정

#### 커스텀 훅

- **`useFetch`**: API 호출 공통 로직

| 기능                        | 설명                       |
| --------------------------- | -------------------------- |
| 로딩 상태 관리              | API 호출 중 로딩 상태 추적 |
| 에러 처리 및 타입 안전성    | 타입 안전한 에러 핸들링    |
| 재사용 가능한 API 실행 함수 | 범용 API 호출 함수 제공    |

- **`useInput`**: 입력 폼 상태 관리

#### 폴링 기반 상태 업데이트

- `createPolling` 유틸 함수 구현
- 실시간 SystemStatus 폴링 (`/system/status`)
- 조건부 폴링 제어 및 에러 처리
- 자동 새로고침 및 UI 상태 동기화

#### UI 개선

- 스타일 구조 정리
- 반응형 UI 적용

</details>

## 기술 스택

### Frontend

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61CAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-443f59?style=flat-square&logo=zustand&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)

### Backend

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-FE0902?style=flat-square&logo=typeorm&logoColor=white)
![SWC](https://img.shields.io/badge/SWC-FFD700?style=flat-square&logo=swc&logoColor=black)
![Jest](https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest&logoColor=white)

### 인프라

![Ncloud](https://img.shields.io/badge/Ncloud-03C75A?style=flat-square&logo=naver&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=flat-square&logo=nginx&logoColor=white)

---

> _A browser-based operating system emulator for learning and experimentation._
