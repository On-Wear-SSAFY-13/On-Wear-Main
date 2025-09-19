/**
 * 테스트 환경변수 관리 유틸리티
 */

export interface TestEnvConfig {
  TEST_USER_EMAIL: string
  TEST_USER_NAME: string
  TEST_USER_ID: string
  TEST_ACCESS_TOKEN: string
}

/**
 * 필수 환경변수들이 모두 설정되어 있는지 검증
 */
export function validateTestEnvironment(): TestEnvConfig {
  const requiredEnvVars: (keyof TestEnvConfig)[] = [
    'TEST_ACCESS_TOKEN',
    'TEST_USER_ID',
    'TEST_USER_EMAIL',
    'TEST_USER_NAME',
  ]

  const missingVars: string[] = []

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missingVars.push(envVar)
    }
  }

  if (missingVars.length > 0) {
    throw new Error(
      `다음 환경변수들이 .env.test.local 파일에 설정되지 않았습니다: ${missingVars.join(', ')}\n` +
        '예시:\n' +
        'TEST_USER_EMAIL=your-email@example.com\n' +
        'TEST_USER_NAME=Your Name\n' +
        'TEST_USER_ID=123\n' +
        'TEST_ACCESS_TOKEN=your-jwt-token',
    )
  }

  return {
    TEST_USER_EMAIL: process.env.TEST_USER_EMAIL!,
    TEST_USER_NAME: process.env.TEST_USER_NAME!,
    TEST_USER_ID: process.env.TEST_USER_ID!,
    TEST_ACCESS_TOKEN: process.env.TEST_ACCESS_TOKEN!,
  }
}

/**
 * 테스트용 인증 데이터 생성
 */
export function createTestAuthData() {
  const env = validateTestEnvironment()

  return {
    state: {
      isLoggedIn: true,
      accessToken: env.TEST_ACCESS_TOKEN,
      member: {
        memberId: Number(env.TEST_USER_ID),
        memberEmail: env.TEST_USER_EMAIL,
        memberName: env.TEST_USER_NAME,
      },
      grantType: 'Bearer',
    },
    version: 0,
  }
}

/**
 * 환경변수 정보를 콘솔에 출력 (디버깅용, 토큰은 마스킹)
 */
export function logTestEnvInfo() {
  const env = validateTestEnvironment()

  console.log('=== 테스트 환경변수 정보 ===')
  console.log(`사용자 이메일: ${env.TEST_USER_EMAIL}`)
  console.log(`사용자 이름: ${env.TEST_USER_NAME}`)
  console.log(`사용자 ID: ${env.TEST_USER_ID}`)
  console.log(`액세스 토큰: ${env.TEST_ACCESS_TOKEN.substring(0, 20)}...`)
  console.log('============================')
}
