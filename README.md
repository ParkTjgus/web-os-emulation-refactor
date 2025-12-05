
<div align="center">

> **웹 브라우저에서 동작하는 운영체제 시뮬레이터**  
> 터미널부터 GUI, 다양한 애플리케이션까지 포함하는 완전한 웹 OS 환경

</div>

<div align="center">
<strong>Web22 팀의 프로젝트를 Web05 팀이 refactoring 합니다.</strong>
</div>

## 🖥️ What is WebOS Emulator?

WebOS Emulator는 웹 브라우저에서 동작하는 가상 운영체제를 구현하는 프로젝트입니다.  
터미널 명령어 실행, 파일 시스템 관리, 윈도우 매니저, 그리고 다양한 GUI 애플리케이션까지 포함하는 완전한 웹 OS 환경 구축을 목표로 합니다.

> 프론트엔드는 UI 렌더링에 집중하고, 모든 로직과 상태 관리는 백엔드에서 처리하는 아키텍처로 설계되었습니다.

<div align="center">

<img src="https://i.pinimg.com/originals/d3/62/e2/d362e266417128a343ed074033586f9e.gif" alt="WebOS Emulator Demo" width=980>

</div>

## ✨ 주요 특징

- **실시간 반응형 웹 OS**: SSE(Server-Sent Events)를 이용한 실시간 상태 동기화 및 동적 UI
- **가상 데스크톱 환경**: 아이콘, 배경화면, 하단 바를 포함한 친숙한 데스크톱 UI
- **윈도우 관리 시스템**: 드래그, 리사이즈, 레이어(z-index) 관리가 가능한 윈도우 매니저
- **대화형 터미널**: `xterm.js` 기반의 가상 터미널 및 다양한 시스템/파일 명령어 지원
- **가상 파일 시스템**: 사용자별 독립적인 파일 및 디렉토리 관리
- **백엔드 중심 아키텍처**: 모든 시스템 로직과 상태를 NestJS 백엔드에서 중앙 관리

<br>

## 🛠️ 기술 스택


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
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)

<br>

## 🚀 시작하기

### 배포 주소
아래 주소에 접속하면 프로젝트를 이용하실 수 있습니다.
* [Web-os-emulation](http://175.106.96.98/)

### 개발 모드로 실행

프로젝트를 개발 모드로 실행하는 방법입니다. Docker와 Docker Compose가 설치되어 있어야 합니다.

1. 루트 디렉토리에 `.env` 파일을 생성하고 데이터베이스 정보를 입력하세요.

    ```bash
    # server/.env 파일 생성
    cd server
    cp env.dev.temp .env
    ```

2. docker를 실행하세요

    ```bash
    pnpm docker:dev
    ```

이제 `http://localhost:5173`으로 접속하세요.

---

## 🧑‍💻 팀원 소개

<table>
  <tbody>
    <tr>
      <td align="center"><b>J110</b></td>
      <td align="center"><b>J307</b></td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/ParkTjgus">
          <img src="https://avatars.githubusercontent.com/u/129525514?v=4" width="160px;" alt=""/><br />
          <b>박서현</b>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/Enble">
          <img src="https://avatars.githubusercontent.com/u/68385400?v=4" width="160px;" alt=""/><br />
          <b>최재영</b>
        </a>
      </td>
    </tr>
  </tbody>
</table>

---

> _A browser-based operating system emulator for learning and experimentation._
