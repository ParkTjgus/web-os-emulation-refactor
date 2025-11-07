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
> 서버는 **추후** 배포 시 `http://localhost:3000`에서 실행될 예정입니다.

**터미널 2 - 클라이언트 실행:**

```bash
cd client
yarn dev
```

클라이언트는 `http://localhost:5173`(또는 Vite가 할당한 포트)에서 실행됩니다.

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

## 현재 구현 상태

### 완료된 기능

- **데이터베이스 설계**: TypeORM 엔티티 정의
  - User (사용자)
  - File (파일 시스템)
  - Window (윈도우)
  - Process (프로세스)
  - Application (애플리케이션)
  - SystemStatus (시스템 상태)

- **시스템 상태 관리**: SystemStatus 서비스 구현
  - 시스템 상태 초기화
  - 부팅/마운트/네트워크/세션 상태 관리
  - 커널 정보 추적

- **프론트엔드 UI**: 기본 컴포넌트 구조 및 윈도우매니저
  - 윈도우 매니저 컴포넌트
  - 터미널 컴포넌트
  - 데스크톱 페이지
  - 데스크톱 바 컴포넌트
  - 윈도우매니저 MVP 구현(`zustand`)

---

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
![Jest](https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest&logoColor=white)

### 인프라

![Ncloud](https://img.shields.io/badge/Ncloud-03C75A?style=flat-square&logo=naver&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

---

## 📁 프로젝트 구조

```
web-os-emulation/
├── client/                 # React + Vite 프론트엔드
│   ├── src/
│   │   ├── components/    # 컴포넌트 (터미널, 윈도우 매니저, 데스크톱 바)
│   │   ├── pages/         # 페이지 (데스크톱)
│   │   ├── store/         # 상태 관리 (Zustand)
│   │   ├── styles/        # 전역 스타일 (Tailwind CSS)
│   │   └── types/         # TypeScript 타입 정의
│   └── vite.config.ts
│
└── server/                # NestJS 백엔드
    ├── src/
    │   ├── entities/      # TypeORM 엔티티 (User, File, Window, Process, Application, SystemStatus)
    │   ├── modules/       # NestJS 모듈 (Database, System)
    │   ├── main.ts        # 애플리케이션 진입점
    │   └── app.module.ts  # 루트 모듈
    └── env.example        # 환경 변수 예시
```

---

## 🌟 개발 현황

**Phase 1 — 데이터베이스 설계, 시스템 테이블 생성 및 윈도우 매니저 및 UI 컴포넌트 구축**

---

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
          <img src="https://avatars.githubusercontent.com/u/167273831?v=4" width="120px;" alt=""/><br />
          <b>이기필</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/tomass22">
          <img src="https://avatars.githubusercontent.com/u/99718084?v=4" width="120px;" alt=""/><br />
          <b>이정훈</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/cjy3458">
          <img src="https://avatars.githubusercontent.com/u/81355787?v=4" width="120px;" alt=""/><br />
          <b>최재영</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/mindaaaa">
          <img src="https://avatars.githubusercontent.com/u/147925385?v=4" width="120px;" alt=""/><br />
          <b>홍민정</b>
        </a>
      </td>
    </tr>
  </tbody>
</table>

---

> _A browser-based operating system emulator for learning and experimentation._
