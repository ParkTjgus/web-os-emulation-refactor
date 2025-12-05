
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


## 🚀 리팩토링 (2025.11.24 ~ 2025.12.04)

단순 기능 구현을 넘어, 사용자에게 **지속적으로 쾌적한 경험**을 제공하고 다중 사용자 환경에서도 **안정적인 성능**을 보장하는 것을 목표로 2주간의 리팩토링을 진행했습니다.

###  Frontend: 사용자 경험(UX) 및 렌더링 최적화

#### 겪었던 문제
- **터미널 입력 지연**: 터미널 입력 시 프레임 타임이 383.5ms까지 치솟으며 심각한 렌더링 지연 발생.
- **화면 깜빡임 (Flickering)**: 타이핑 시마다 줄 전체를 다시 그리는 로직으로 인해 화면이 깜빡이는 현상.
- **시스템 프리즈**: 대용량 텍스트 출력 시 메인 스레드 과부하로 브라우저가 일시적으로 멈춤.

#### 해결 방안 및 적용 기술
1.  **GPU 가속 (Composite 계층 활용)**
    - **문제**: 커서 애니메이션에 `background-color`를 사용하여 불필요한 `Paint` 이벤트와 CPU 부하 유발.
    - **해결**: `opacity` 속성으로 애니메이션을 변경하여 `Paint`를 건너뛰고 GPU가 처리하는 `Composite` 단계만 수행하도록 최적화.
2.  **터미널 제어 문자 (ANSI Escape Codes)**
    - **문제**: 줄 전체를 지우고 다시 그리는 비효율적인 렌더링 방식.
    - **해결**: `\x1b[K`(줄 지우기), `\x1b[s`(커서 저장) 등 제어 문자를 활용하여 변경된 부분만 업데이트하도록 로직 개선.
3.  **이벤트 처리 최적화 (Throttle 이원화)**
    - **문제**: 잦은 `mousemove` 이벤트가 불필요한 서버 통신과 렌더링 부하를 유발.
    - **해결**: 사용자 UI는 즉각적인 반응성을 위해 Throttle 없이 처리하고, 서버 전송만 Throttle을 적용하여 부드러운 사용자 경험과 시스템 안정성을 모두 확보.

#### 최종 성과
- **LCP (로딩 속도)**: **0.83s** (목표 2.5s 이내 달성 ✅)
- **INP (입력 반응)**: 평균 **30ms** (목표 200ms 이내 달성 ✅)
- **FPS**: 터미널 입력 중 **60 FPS** 유지 (기존 12~30 FPS에서 대폭 향상)
- **메인 스레드 부하**: 애니메이션 처리 시간 **383.5ms → 0ms** (GPU 위임)

### Backend: 동시성 및 처리량 최적화

#### 겪었던 문제
- **낮은 처리량 (Low Throughput)**: 50명의 동시 사용자 환경에서 RPS(초당 요청 수)가 **21.98**에 불과.
- **DB 커넥션 병목**: 커넥션 풀 부족으로 사용자 요청이 대기 상태에 빠져 전체 처리량 저하.
- **비효율적 SSE 브로드캐스트**: `forEach`를 사용한 순차적 이벤트 전송으로 사용자 수에 따라 응답 시간 증가.
- **N+1 쿼리**: 연관 관계 조회 시 불필요한 쿼리가 반복적으로 실행됨.

#### 해결 방안 및 적용 기술
1.  **데이터베이스 커넥션 풀 튜닝**
    - **문제**: 기본 커넥션 풀 크기(~10개)가 동시 요청을 감당하지 못함.
    - **해결**: 부하 테스트를 통해 병목 지점을 확인하고, 커넥션 풀 크기를 **50**으로 확장하여 커넥션 대기 시간 최소화. (가장 큰 성능 개선 요인)
2.  **비동기 병렬 처리**
    - **문제**: 순차적인 SSE 브로드캐스트로 인한 지연.
    - **해결**: `Promise.allSettled()`를 도입하여 모든 사용자에게 이벤트를 **병렬**로 전송, 100명 기준 전송 시간을 50~70% 단축.
3.  **쿼리 및 HTTP 최적화**
    - **N+1 해결**: `IN` 쿼리 및 `Map` 자료구조를 활용하여 쿼리 횟수를 **N+1회 → 1+1회**로 최적화.
    - **인덱싱**: 복합 인덱스(`@Index`)를 추가하여 정렬 및 조회 성능 개선.
    - **HTTP 압축**: `compression` 미들웨어를 도입하여 JSON 응답 크기를 20-30% 감소.
4.  **메모리 누수 방지**
    - **문제**: 비정상 종료된 SSE 연결 객체가 메모리에 축적됨.
    - **해결**: 닫힌 연결을 주기적으로 탐지하고 정리하는 메커니즘을 구현하여 장시간 운영 안정성 확보.

#### 최종 성과
- **RPS (처리량)**: **21.98 → 73.10** (**+232.8%** 향상)
- **P95 응답 시간**: **4.97ms → 3.20ms** (**-35.6%** 개선)
- **최대 동시 사용자**: 50명 → **400명** 안정적 처리 (**+700%** 향상)
- **에러율**: 부하 테스트 전 구간에서 **0%** 유지

<br>

자세한 내용은 아래 문서를 확인해주세요
- [📄 FE 리팩토링 보고서](https://github.com/boostcampwm2025/refactor-web05-web-os-emulation/wiki/FE-%EB%A6%AC%ED%8C%A9%ED%86%A0%EB%A7%81-%EB%B3%B4%EA%B3%A0%EC%84%9C)
- [📄 BE 리팩토링 보고서](https://github.com/boostcampwm2025/refactor-web05-web-os-emulation/wiki/BE-%EB%A6%AC%ED%8C%A9%ED%86%A0%EB%A7%81-%EB%B3%B4%EA%B3%A0%EC%84%9C)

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
