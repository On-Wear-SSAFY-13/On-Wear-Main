// ESLint 사용하지 않는 변수 테스트 파일
// 이 파일은 _ 접두사 예외 처리를 시연합니다

export function testUnusedVariables() {
  // ❌ _ 접두사 없이는 ESLint 에러가 발생합니다
  // const unusedVar = 'this will cause error';

  // ✅ _ 접두사가 있는 변수들은 ESLint 에러를 발생시키지 않습니다
  const _unusedApiData = 'API 준비되면 나중에 사용할 예정'
  const _futureConfig = {
    apiUrl: 'https://api.example.com',
    timeout: 5000,
  }
  const _temporaryVariable = '향후 개발을 위한 임시 변수'

  // ✅ _ 접두사가 있는 함수 매개변수도 무시됩니다
  const handleClick = (_event: MouseEvent, _data: unknown) => {
    console.log('클릭 처리됨')
    // _event와 _data 매개변수는 사용되지 않지만 ESLint 에러를 발생시키지 않습니다
  }

  // ✅ _ 접두사가 있는 catch 에러 변수
  try {
    throw new Error('test')
  } catch (_error) {
    // _error는 사용되지 않지만 ESLint 에러를 발생시키지 않습니다
    console.log('에러 캐치됨')
  }

  // ✅ 일반적으로 사용되는 변수는 정상적으로 작동합니다
  const message = 'Hello World'
  console.log(message)

  return handleClick
}

// _ 접두사로 구조분해할당 테스트
export function testDestructuring() {
  const data = { name: 'John', age: 30, email: 'john@example.com' }

  // ✅ _ 접두사가 있는 사용되지 않는 구조분해할당 변수
  const { name, _age, _email } = data

  return name // name만 사용하고, _age와 _email은 ESLint에서 무시됩니다
}

// _ 접두사로 화살표 함수 매개변수 테스트
export const testArrowFunction = (_unused: string, used: number) => {
  return used * 2
}
