# 테스트 환경 설정 가이드

## Playwright 테스트 실행을 위한 환경변수 설정

### 1. 환경변수 파일 생성

프로젝트 루트에 `.env.test.local` 파일을 생성하고 다음 내용을 추가하세요:

```bash
# .env.test.local (Git에 업로드되지 않음)
TEST_USER_EMAIL=your_email@example.com
TEST_USER_NAME=your_name
TEST_USER_ID=your_user_id
TEST_ACCESS_TOKEN=your_actual_jwt_token
```

### 2. JWT 토큰 획득 방법

1. 브라우저에서 애플리케이션에 로그인
2. 개발자 도구 → Application → Local Storage → `auth-storage` 확인
3. `accessToken` 값을 복사하여 `TEST_ACCESS_TOKEN`에 설정

### 3. 테스트 실행

```
# Playwright UI 실행
npx playwright test --ui
```

### 4. 보안 주의사항

- `.env.test.local` 파일은 절대 Git에 커밋하지 마세요
- 실제 프로덕션 토큰을 사용하지 마세요
- 테스트용 계정을 별도로 만들어 사용하는 것을 권장합니다

### 5. CI/CD 환경 설정

CI/CD 파이프라인에서는 환경변수를 별도로 설정하거나 모킹된 데이터를 사용하세요.
