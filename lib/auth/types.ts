/** 앱 전역에서 사용하는 로그인 사용자(추후 Supabase 세션도 이 형태로 매핑). */
export type SessionUser = {
  id: string
  email: string
}
