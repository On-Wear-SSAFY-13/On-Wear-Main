# 젠킨스 CI/CD 설정 가이드

## 📋 목차

1. [사전 준비사항](#사전-준비사항)
2. [초기 환경 설정](#초기-환경-설정)
3. [Docker out of Docker (DooD) 적용](#docker-out-of-docker-dood-적용)
4. [Jenkins 파이프라인 구성](#jenkins-파이프라인-구성)
5. [프론트엔드 정적 빌드](#프론트엔드-정적-빌드)
6. [Git 서브트리 전환](#git-서브트리-전환)
7. [개발 환경 설정](#개발-환경-설정)

---

## 🚀 사전 준비사항

### 도메인 설정

Route 53에서 도메인을 발급받아야 합니다.

**현재 설정된 도메인:**
- [myssafy.com](http://myssafy.com)
- [www.myssafy.com](http://www.myssafy.com)

---

## ⚙️ 초기 환경 설정

### SSL 인증서 설정

```bash
# 시스템 업데이트 및 certbot 설치
apt update
apt install certbot python3-certbot-nginx -y

# nginx 중지 및 비활성화
sudo systemctl stop nginx
sudo systemctl disable nginx

# SSL 인증서 발급
certbot certonly --standalone -d www.myssafy.com
# 이메일 주소: dlwogns6818@gmail.com

# 인증서 발급 성공 시 출력:
# Successfully received certificate.
# Certificate is saved at: /etc/letsencrypt/live/www.myssafy.com/fullchain.pem
# Key is saved at:         /etc/letsencrypt/live/www.myssafy.com/privkey.pem
```

### Docker 설치

> **참고:** 현재 Docker 버전이 2버전이 아니라서 빌드 과정에서 문제가 발생할 수 있습니다.  
> 공식 문서의 설치 과정을 따라야 안정적인 Docker를 사용할 수 있습니다.

**Docker 공식 설치 가이드:** https://docs.docker.com/engine/install/ubuntu/

```bash
# Docker 공식 GPG 키 추가
sudo apt-get update
sudo apt-get install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Docker 저장소를 Apt 소스에 추가
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Docker 설치
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin -y
```

### Docker Compose 파일 생성

다음 파일들을 생성해야 합니다:

#### `docker-compose.yml`

```yaml
services:
  nginx:
    image: nginx:latest
    container_name: nginx
    ports:
      - "8443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - jenkins
    restart: always

  jenkins:
    build: ./jenkins
    container_name: jenkins
    volumes:
      - /var/jenkins_home:/var/jenkins_home # 호스트 경로와 동기화
      - /var/run/docker.sock:/var/run/docker.sock
    group_add:
      - 988
    restart: always
```

#### `nginx/nginx.conf`

```nginx
worker_processes auto;
events {
    worker_connections 1024;
}

http {
    # Jenkins 컨테이너를 백엔드로 정의 (서비스명 jenkins, 포트 8080)
    upstream jenkins {
        server jenkins:8080;
    }

    # HTTPS 처리 서버 블록
    server {
        listen 443 ssl;  # 443번 포트(HTTPS)
        server_name www.myssafy.com myssafy.com;

        # SSL 인증서 경로 (certbot에서 발급받은 파일)
        ssl_certificate     /etc/letsencrypt/live/www.myssafy.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/www.myssafy.com/privkey.pem;

        # 모든 요청을 Jenkins 컨테이너로 프록시
        location / {
            proxy_pass http://jenkins;

            # 원래 요청 정보를 Jenkins에 전달
            proxy_set_header Host $host;                      # 클라이언트가 요청한 Host 헤더 그대로 전달
            proxy_set_header X-Real-IP $remote_addr;          # 실제 클라이언트 IP 전달
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; # 클라이언트 → 프록시 체인 전달
            proxy_set_header X-Forwarded-Proto $scheme;       # 요청이 HTTP/HTTPS인지 전달
        }
    }
}
```

#### `jenkins/Dockerfile`

```dockerfile
# 공식 젠킨스 LTS 이미지를 기반으로 사용
FROM jenkins/jenkins:lts

# root 사용자로 전환하여 패키지 설치
USER root

# Docker CLI 설치에 필요한 패키지 및 Docker 공식 GPG 키 등록
RUN apt-get update && apt-get install -y lsb-release curl gnupg
RUN curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
RUN echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Docker CLI 설치
RUN apt-get update && apt-get install -y docker-ce-cli

# 다시 jenkins 사용자로 전환
USER jenkins
```

### 서비스 실행

```bash
# Docker Compose 빌드 및 실행
docker compose build
docker compose up -d
```

**Jenkins 접속 URL:** [myssafy.com:8443/](http://myssafy.com:8443/)

---

## 🧪 서비스 분리 검증하기

테스트 서버로 사용되기 전 실제로 분리되는지 확인하는 과정입니다.

### `docker-compose-test.yml`

```yaml
services:
  test-app:
    image: nginx:alpine
    container_name: test_app
    ports:
      - "80:80"     # HTTP
      - "443:443"   # HTTPS
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./nginx/test.conf:/etc/nginx/nginx.conf:ro
    restart: always
```

### `nginx/test.conf`

```nginx
user  nginx;
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    server {
        listen 80;
        server_name www.myssafy.com myssafy.com;
        return 301 https://$host$request_uri;
    }

    server {
        listen 443 ssl;
        server_name www.myssafy.com;

        ssl_certificate     /etc/letsencrypt/live/www.myssafy.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/www.myssafy.com/privkey.pem;

        root /usr/share/nginx/html;
        index index.html;
    }
}
```

### 테스트 실행

```bash
docker-compose -f docker-compose-test.yml up -d
```

---

## 🐳 Docker out of Docker (DooD) 적용

### 개요

이전 설정에서 기존 서비스와 분리한 Jenkins에 DooD 기술을 통해 호스트의 Docker를 적용해보겠습니다.

> **💡 Docker out of Docker (DooD)**
> 
> 도커 컨테이너 내부에서 호스트(현재는 EC2) 시스템의 도커를 사용하는 기술 방식으로, 컨테이너 내부에서 호스트의 도커 엔진에 명령을 내릴 수 있습니다.
> 
> 어떻게 보면 제어의 역전 상태입니다.

### Jenkins 수정

Jenkins Dockerfile의 내용이 변경되었습니다. Docker 버전 업그레이드를 반영하기 위해 Docker 공식 문서의 설치 방법을 적용했습니다.

#### `jenkins/Dockerfile`

```dockerfile
# 공식 젠킨스 LTS 이미지를 기반으로 사용
FROM jenkins/jenkins:lts

# root 사용자로 전환하여 패키지 설치
USER root

# Docker CLI 설치에 필요한 패키지 및 Docker 공식 GPG 키 등록
RUN apt-get update && apt-get install -y lsb-release curl gnupg
RUN curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
RUN echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Docker CLI 설치
RUN apt-get update && apt-get install -y docker-ce-cli

# 다시 jenkins 사용자로 전환
USER jenkins
```

### 호스트 권한 설정

호스트단 Docker의 실행권한을 부여하기 위해 다음과 같이 설정합니다.

> **⚠️ 중요:** `/var/jenkins_home` 디렉터리는 1000:1000 권한으로 호스트에 생성해야 합니다.

```bash
mkdir /var/jenkins_home
chown -R 1000:1000 /var/jenkins_home
```

#### `docker-compose.yml`

```yaml
services:
  nginx:
    image: nginx:latest
    container_name: nginx
    ports:
      - "8443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - jenkins
    restart: always

  jenkins:
    build: ./jenkins
    container_name: jenkins
    volumes:
      - /var/jenkins_home:/var/jenkins_home # 호스트 경로랑 동기화되어야 편함
      - /var/run/docker.sock:/var/run/docker.sock
    group_add:
      - 988
    restart: always
```

### DooD 시작해보기

테스트 서버에서 사용될 웹 접속을 위해 nginx를 시범적으로 DooD 방식으로 사용되도록 해보겠습니다.

> **참고:** 아래 컴포즈 파일에서 volumes는 호스트 기준 경로입니다. docker.socket이 호스트에 있으므로 실행경로가 호스트 관점에서 잡힙니다.

#### `docker-compose-test.yml`

```yaml
services:
  test-app:
    build:
      context: nginx
      dockerfile: Dockerfile-test
    container_name: test_app
    ports:
      - "80:80"     # HTTP
      - "443:443"   # HTTPS
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
    restart: always
```

#### `nginx/Dockerfile-test`

```dockerfile
FROM nginx:alpine

COPY ./test.conf /etc/nginx/nginx.conf

CMD ["nginx", "-g", "daemon off;"]
```

#### `nginx/test.conf`

```nginx
events {}

http {
    server {
        listen 80;
        listen 443 ssl;

        server_name www.myssafy.com;

        ssl_certificate     /etc/letsencrypt/live/www.myssafy.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/www.myssafy.com/privkey.pem;

        location / {
            return 200 "Hello from Jenkins Nginx!\n";
        }
    }
}
```

### Jenkins 파이프라인 작성

Jenkins 파이프라인도 작성해보겠습니다.

> **참고:** 
> - 여기서 실행되는 컴포즈 파일은 위에서 작성했던 내용을 그대로 옮겨온 상태입니다.
> - 저장되어야 할 경로는 Jenkins 컨테이너에서 `jenkins_home/workspace/compose test` 입니다.

```yaml
pipeline {
    agent any
    stages {
        stage('Build') {
            steps {
                sh 'docker compose -f docker-compose-test.yml up -d'
            }
        }
    }
}
```

### 실행 결과 확인

실행 시 정상 동작을 확인할 수 있습니다.

호스트단에서 Docker가 실행되는 것도 관측 가능합니다:

```bash
root@ip-172-31-63-226:/home/ubuntu# docker ps
# CONTAINER ID   IMAGE            COMMAND                  CREATED          STATUS          PORTS                                                                          NAMES
# d9f4f3c20ba9   nginx:alpine     "/docker-entrypoint.…"   3 minutes ago    Up 3 minutes    0.0.0.0:80->80/tcp, [::]:80->80/tcp, 0.0.0.0:443->443/tcp, [::]:443->443/tcp   test_app
# 86987d272fe0   ubuntu-jenkins   "/usr/bin/tini -- /u…"   35 minutes ago   Up 35 minutes   8080/tcp, 50000/tcp                                                            jenkins
# 51f1377c6169   nginx:latest     "/docker-entrypoint.…"   42 minutes ago   Up 34 minutes   80/tcp, 0.0.0.0:8443->443/tcp, [::]:8443->443/tcp 
```

---

## 🔄 Jenkins 파이프라인 구성

### GitLab 및 Mattermost 연동

#### 기능 명세

- **Build 단계**
    - 실행 조건:
        - `feature/*` 또는 `hotfix/*` 브랜치가 `develop`으로 MR(Open) 되었을 때
        - `feature/*` 또는 `hotfix/*` 브랜치가 `develop`으로 직접 Push 되었을 때
    - 수행 작업:
        - 대상 브랜치 체크아웃
        - `docker-compose-test.yml` 기반 빌드 수행
    - 성공 시: Mattermost에 빌드 성공 알림 전송
    - 실패 시: Mattermost에 빌드 실패 알림 전송 및 GitLab MR 댓글 등록
- **Deploy 단계**
    - 실행 조건:
        - MR이 `develop` 브랜치로 Merge 완료된 경우
    - 수행 작업:
        - `docker-compose-test.yml` 기반 컨테이너 실행 (`up -d`)

```groovy
pipeline {
    agent any
    stages {
        stage('Build') {
            when {
                expression {
                    (env.gitlabMergeRequestState == "opened" &&
                     env.gitlabTargetBranch == "develop" &&
                     (env.gitlabSourceBranch?.startsWith("feature/") || env.gitlabSourceBranch?.startsWith("hotfix/"))) ||

                    (env.gitlabActionType == "PUSH" &&
                     env.gitlabTargetBranch == "develop" &&
                     (env.gitlabBranch?.startsWith("feature/") || env.gitlabBranch?.startsWith("hotfix/")))
                }
            }
            steps {
                echo "테스트 서버 빌드 실행 (소스 브랜치: ${env.gitlabSourceBranch ?: env.gitlabBranch})"

                checkout([$class: 'GitSCM',
                    branches: [[name: "*/${env.gitlabSourceBranch ?: env.gitlabBranch}"]],
                    userRemoteConfigs: [[
                        url: 'https://lab.ssafy.com/dlwogns6818/frontend.git',
                        credentialsId: 'gitlab-frontend-auth'
                    ]]
                ])

                script {
                    try {
                        sh 'docker compose -f docker-compose-test.yml build'
                    } catch (Exception e) {
                        env.ERROR_LOG = e.getMessage()
                        throw e
                    }
                }
            }
            post {
                success {
                    script {
                        def Author_Email = sh(script: "git show -s --pretty=%ae", returnStdout: true).trim()
                        def Author_Name = Author_Email.split('@')[0]
                        def MR_URL = "${env.gitlabSourceRepoHomepage}/-/merge_requests/${env.gitlabMergeRequestIid}"

                        withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MM_WEBHOOK')]) {
                            mattermostSend(
                                color: 'good',
                                message: ":white_check_mark: **테스트 서버 빌드 성공**\n" +
                                         "*Job*: `${env.JOB_NAME}`\n" +
                                         "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n" +
                                         "*MR*: [Merge Request](${MR_URL})\n\n" +
                                         ":rocket: @${Author_Name} 님, 확인해주세요!",
                                endpoint: MM_WEBHOOK
                            )
                        }
                    }
                }
                failure {
                    script {
                        def Author_Email = sh(script: "git show -s --pretty=%ae", returnStdout: true).trim()
                        def Author_Name = Author_Email.split('@')[0]

                        def errorMsg = env.ERROR_LOG ?: "로그 캡처 실패"
                        def logLink = "${env.BUILD_URL}consoleFull"

                        withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MM_WEBHOOK')]) {
                            mattermostSend(
                                color: 'danger',
                                message: ":x: **테스트 서버 빌드 실패**\n" +
                                         "*Job*: `${env.JOB_NAME}`\n" +
                                         "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n\n" +
                                         "```" + errorMsg + "```\n" +
                                         ":page_facing_up: [전체 로그 보기](${logLink})\n" +
                                         ":warning: @${Author_Name} 님, 확인이 필요합니다!",
                                endpoint: MM_WEBHOOK
                            )
                        }

                        addGitLabMRComment(comment:
                            ":x: **Jenkins 테스트 서버 빌드 실패**\n" +
                            "*Job*: `${env.JOB_NAME}`\n" +
                            "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n\n" +
                            "```" + errorMsg + "```\n" +
                            ":page_facing_up: [전체 로그 보기](${logLink})\n" +
                            ":bangbang: 원인 확인 후 재시도 부탁드립니다."
                        )
                    }
                }
            }
        }

        stage('Deploy') {
            when {
                expression {
                    env.gitlabActionType == "MERGE" &&
                    env.gitlabTargetBranch == "develop" &&
                    env.gitlabMergeRequestState == "merged"
                }
            }
            steps {
                echo "테스트 서버 배포 실행 (develop merge)"
                sh 'docker compose -f docker-compose-test.yml down test-app | true'
                sh 'docker compose -f docker-compose-test.yml up -d test-app'
            }
            post {
                success {
                    script {
                        def Author_Email = sh(script: "git show -s --pretty=%ae", returnStdout: true).trim()
                        def Author_Name = Author_Email.split('@')[0]

                        withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MM_WEBHOOK')]) {
                            mattermostSend(
                                color: 'good',
                                message: ":rocket: **테스트 서버 배포 성공**\n" +
                                        "*Job*: `${env.JOB_NAME}`\n" +
                                        "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n\n" +
                                        "@${Author_Name} 님, 확인해주세요!",
                                endpoint: MM_WEBHOOK
                            )
                        }
                    }
                }
                failure {
                    script {
                        def Author_Email = sh(script: "git show -s --pretty=%ae", returnStdout: true).trim()
                        def Author_Name = Author_Email.split('@')[0]

                        def errorMsg = env.ERROR_LOG ?: "로그 캡처 실패"
                        def logLink = "${env.BUILD_URL}consoleFull"

                        withCredentials([string(credentialsId: 'mattermost-webhook-url', variable: 'MM_WEBHOOK')]) {
                            mattermostSend(
                                color: 'danger',
                                message: ":x: **테스트 서버 배포 실패**\n" +
                                        "*Job*: `${env.JOB_NAME}`\n" +
                                        "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n\n" +
                                        "```" + errorMsg + "```\n" +
                                        ":page_facing_up: [전체 로그 보기](${logLink})\n" +
                                        "@${Author_Name} 님, 확인이 필요합니다!",
                                endpoint: MM_WEBHOOK
                            )
                        }

                        addGitLabMRComment(comment:
                            ":x: **Jenkins 테스트 서버 배포 실패**\n" +
                            "*Job*: `${env.JOB_NAME}`\n" +
                            "*Build*: [#${env.BUILD_NUMBER}](${env.BUILD_URL})\n\n" +
                            "```" + errorMsg + "```\n" +
                            ":page_facing_up: [전체 로그 보기](${logLink})\n" +
                            ":bangbang: 원인 확인 후 조치 부탁드립니다."
                        )
                    }
                }
            }
        }

    }
}

```

### EC2 갱신 시 주의사항

EC2 인스턴스가 갱신될 때 pem 키가 있는 경로에서 다음 명령을 실행하여 연결 정보를 초기화해야 합니다:

```bash
ssh-keygen -R myssafy.com
```

---

## 🎨 프론트엔드 정적 빌드

### 프론트엔드 정적 빌드 배포 테스트

#### `[test]docker-compose-test.yml`

```yaml
services:
  test-app:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: test_app
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./nginx/test.conf:/etc/nginx/nginx.conf:ro
    restart: always

```

#### `[test]nginx/test.conf`

```
user  nginx;
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name www.myssafy.com myssafy.com;
        return 301 https://$host$request_uri;
    }

    server {
        listen 443 ssl;
        server_name www.myssafy.com;

        ssl_certificate     /etc/letsencrypt/live/www.myssafy.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/www.myssafy.com/privkey.pem;

        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri /index.html;
        }
    }
}

```

#### `[test]frontend/Dockerfile`

```dockerfile
# 1. 빌드 단계
FROM node:20-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. 배포 단계 (nginx)
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

### 프론트엔드 정적 빌드 도입

#### `[apply]docker-compose.yml`

```yaml
services:
  frontend-build:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: frontend_build
    volumes:
      - build_dist:/app/dist
    command: sh -c "npm install && npm run build"

  nginx:
    image: nginx:stable-alpine
    container_name: frontend_nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - build_dist:/usr/share/nginx/html:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    restart: always

volumes:
  build_dist:

```

#### `[apply]frontend/Dockerfile`

```dockerfile
FROM node:20 AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY vite.config.* ./
COPY . .

RUN npm install
RUN npm run build
```

#### `[apply]nginx/nginx.conf`

```nginx
worker_processes auto;
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # HTTP -> HTTPS 리다이렉트
    server {
        listen 80;
        server_name www.myssafy.com myssafy.com;
        return 301 https://$host$request_uri;
    }

    # HTTPS 서버
    server {
        listen 443 ssl;
        server_name www.myssafy.com;

        ssl_certificate     /etc/letsencrypt/live/www.myssafy.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/www.myssafy.com/privkey.pem;

        root /usr/share/nginx/html;
        index index.html;

        location / {
            # SPA 라우팅 대응
            try_files $uri /index.html;
        }
    }
}
```

---

## 🌳 Git 서브트리 전환

### 개요

서브모듈은 커밋이 남지 않는다고 하여, 서브트리로 전환해야 합니다.

### 서브모듈 정리하기 (develop/release 각각 적용)

```bash
git
git submodule deinit -f frontend
git rm -f frontend
rm -rf .git/modules/frontend
rm -f .gitmodules
git add .
git commit -m "Delete submodule settings for [배포할 브랜치] branch"
git push origin [배포할 브랜치]
```

### Docker Compose 수정

```yaml
services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    volumes:
      - dist-data:/app/dist   # build 결과 저장소

  test-app:
    build:
      context: ./nginx
      dockerfile: Dockerfile
    container_name: test_app
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - dist-data:/usr/share/nginx/html:ro  # 같은 volume에서 서빙
      - /etc/letsencrypt:/etc/letsencrypt:ro
    restart: always
    depends_on:
      - frontend

volumes:
  dist-data:
```

### 배포단 파이프라인 수정

서브트리를 갱신하고 해당 브랜치에 푸시합니다.

```groovy
pipeline {
    agent any

    parameters {
        string(name: 'BRANCH_NAME', defaultValue: 'develop', description: 'Branch to build')
    }

    stages {
        stage('Checkout & Update Subtree') {
            steps {
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: "*/${params.BRANCH_NAME}"]],
                    userRemoteConfigs: [[
                        credentialsId: 'gitlab-main-repo-auth',
                        url: 'https://lab.ssafy.com/dlwogns6818/main.git'
                    ]]
                ])

                withCredentials([usernamePassword(credentialsId: 'gitlab-frontend-auth',
                                                  usernameVariable: 'FRONT_USER',
                                                  passwordVariable: 'FRONT_PASS')]) {
                    sh '''
                        git checkout -B ${BRANCH_NAME} origin/${BRANCH_NAME}
                        git config user.name "이재훈"
                        git config user.email "dlwogns6818@lab.ssafy.com"

                        # frontend subtree 갱신
                        git subtree pull --prefix=frontend https://$FRONT_USER:$FRONT_PASS@lab.ssafy.com/dlwogns6818/frontend.git ${BRANCH_NAME} || true
                    '''
                }

                withCredentials([usernamePassword(credentialsId: 'gitlab-main-repo-auth',
                                                    usernameVariable: 'MAIN_USER',
                                                    passwordVariable: 'MAIN_PASS')]) {
                    sh '''
                        git push https://$MAIN_USER:$MAIN_PASS@lab.ssafy.com/dlwogns6818/main.git ${BRANCH_NAME}
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                docker compose -f docker-compose.yml down
                docker compose -f docker-compose.yml up -d --build
                '''
            }
        }
    }
}

```


다른 브랜치임에도 정상적으로 히스토리가 담기는 것을 확인할 수 있습니다.

---

## 🛠️ 개발 환경 설정

### 코드 포매터 설정

이 프로젝트에서는 네이버 Java 코드 포매터를 따릅니다. IntelliJ에 자동으로 적용하도록 설정하는 방법은 다음과 같습니다.

#### IntelliJ에 네이버 코드 포매터 설정하기

**1. 네이버 코드 포매터 XML 다운로드**

네이버 코드 포매터 XML 파일을 [다운로드](https://github.com/naver/hackday-conventions-java/blob/master/rule-config/naver-intellij-formatter.xml)합니다.

**2. IntelliJ에 XML 파일 가져오기**

1. IntelliJ를 열고, 상단 메뉴에서 `File > Settings` (또는 `Preferences` on macOS)를 클릭합니다.
2. `Editor > Code Style > Java`로 이동합니다.
3. 우측 상단의 톱니바퀴 버튼을 클릭하고, `Import Scheme > IntelliJ IDEA Code Style XML`을 선택합니다.
4. 다운로드한 `rule-config/naver-intellij-formatter.xml` 파일을 선택합니다.

**3. 코드 스타일 설정 적용**

1. 적용된 코드 스타일을 선택하고, `OK` 버튼을 클릭하여 설정을 저장합니다.

**4. 프로젝트에 코드 스타일 설정 파일 추가**

프로젝트 내에서 모든 기여자들이 동일한 코드 스타일을 사용할 수 있도록 코드 스타일 설정 파일을 프로젝트에 포함시킵니다.

**5. 코드 저장 시 자동 포매팅 및 import 최적화 설정**

1. IntelliJ를 열고, 상단 메뉴에서 `File > Settings` (또는 `Preferences` on macOS)를 클릭합니다.
2. `Tools > Actions on Save`로 이동합니다.
3. "Reformat code" 및 "Optimize imports" 옵션을 선택합니다.
4. `OK` 버튼을 클릭하여 설정을 저장합니다.

이제 IntelliJ에서 파일을 저장할 때마다 자동으로 코드 포맷팅과 import 최적화가 수행됩니다.

### IntelliJ 자동완성 대소문자 무시

설정하면 대소문자 없이 자동완성을 해줍니다.

**설정 방법:**
`File → Settings → Editor → General → Code Completion`에서 `Match case` 비활성화
