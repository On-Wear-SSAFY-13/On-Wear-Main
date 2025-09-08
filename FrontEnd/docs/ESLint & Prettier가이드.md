# ESLint & Prettier 핵심 가이드

코드 품질 관리를 위한 ESLint와 Prettier 사용법

## ⚡ 핵심 기능

**ESLint**: 코드 품질 검사 (문법, 로직 오류)
**Prettier**: 코드 포맷팅 (스타일 통일)

### 주요 역할 분담

- **ESLint**: 버그 방지, 베스트 프랙티스 강제
- **Prettier**: 코드 스타일 통일, 가독성 향상

## 📦 설치 & 설정

### 1. 패키지 설치

### (이미 패키지 설치를 해놨으므로 팀원들은 npm install만 하셔도 됩니다.)

```bash
# 기본 패키지
npm install --save-dev eslint prettier

# 통합 패키지 (충돌 방지)
npm install --save-dev eslint-config-prettier eslint-plugin-prettier

# React/TypeScript 지원
npm install --save-dev @typescript-eslint/eslint-plugin @typescript-eslint/parser
```

### 2. 설정 파일

**ESLint 설정** (`eslint.config.js`):

```javascript
import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config([
  js.configs.recommended,
  tseslint.configs.recommended,
])
```

**Prettier 설정** (`.prettierrc`):

```json
{
  "useTabs": false,
  "printWidth": 80,
  "tabWidth": 2,
  "singleQuote": true,
  "trailingComma": "all",
  "endOfLine": "lf",
  "semi": false,
  "arrowParens": "always"
}
```

### 3. package.json 스크립트

```json
{
  "scripts": {
    "lint": "eslint . --ext .js,.ts,.jsx,.tsx",
    "lint:fix": "npm run lint -- --fix",
    "format": "prettier . --write",
    "format:check": "prettier . --check"
  }
}
```

## 🚀 사용법

### 기본 명령어

```bash
# 코드 검사
npm run lint

# 자동 수정
npm run lint:fix

# 포맷팅 적용
npm run format

# 포맷팅 확인
npm run format:check
```

### IDE 자동화 (VS Code)

`.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

### Git Hooks 자동화

```json
{
  "lint-staged": {
    "*.{js,ts,jsx,tsx}": ["prettier --write", "eslint --fix"]
  }
}
```

### 통합 이슈

**1. ESLint vs Prettier 충돌**

```bash
# eslint-config-prettier 설치 확인
npm install --save-dev eslint-config-prettier
```

**2. 파일이 계속 변경됨**

```bash
# 설정 불일치, .prettierrc와 .eslintrc 확인 필요
npm run format && npm run lint:fix
```

## 🔧 빠른 문제 해결

### 진단 명령어

```bash
# ESLint 설정 확인
npx eslint --print-config src/App.tsx

# Prettier 설정 확인
npx prettier --find-config-path src/App.tsx

# 특정 파일 검사
npx eslint src/App.tsx
npx prettier --check src/App.tsx
```

### 초기화 & 재설정

```bash
# 캐시 삭제
rm -rf node_modules/.cache

# 의존성 재설치
npm install

# 전체 포맷팅 적용
npm run format && npm run lint:fix
```

## 📋 체크리스트

### 새 프로젝트 설정

- [ ] ESLint, Prettier 패키지 설치
- [ ] 설정 파일 생성 (`.prettierrc`, `eslint.config.js`)
- [ ] package.json 스크립트 추가
- [ ] IDE 확장프로그램 설치
- [ ] Git hooks 설정 (husky + lint-staged)

### 팀 프로젝트 참여

- [ ] 의존성 설치 (`npm install`)
- [ ] IDE 설정 적용
- [ ] 테스트 실행 (`npm run lint`, `npm run format`)
- [ ] 기존 설정 파일 확인
