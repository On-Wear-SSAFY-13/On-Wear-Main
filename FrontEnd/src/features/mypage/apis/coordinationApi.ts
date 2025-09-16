import apiInstance from '@/common/core/apiInstance'
import { type CoordinationApiResponse } from '@/features/mypage/types'

/**
 * 내 코디 목록 조회 API
 * GET /my/coordination
 * Authorization: Bearer {JWT_ACCESS_TOKEN}
 */
export const getCoordination = async (): Promise<CoordinationApiResponse> => {
  const response =
    await apiInstance.get<CoordinationApiResponse>('/my/coordination')
  return response.data
}
