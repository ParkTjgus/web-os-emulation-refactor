# 빌드용 이미지
FROM node:22-alpine AS build

# --frozen-lockfile 옵션을 사용하여 명시된 버전으로 설치 강제
WORKDIR /app

# 빌드 인수 받기
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package.json yarn.lock ./
RUN yarn install

COPY . .
RUN yarn build

# 프로덕션용 이미지
FROM nginx:stable-alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

# 포트 바인딩 알림
EXPOSE 80

# Nginx가 포그라운드에서 계속 실행되도록 설정 -> Nginx는 기본적으로 백그라운드에서 실행됨
CMD ["nginx", "-g", "daemon off;"]