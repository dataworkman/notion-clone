"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromParam = searchParams.get("from") || "/"
  const from =
    fromParam.startsWith("/") && fromParam !== "/login" && fromParam !== "/register"
      ? fromParam
      : "/"
  const authErr = searchParams.get("error")
  const [loading, setLoading] = useState(false)
  const [supabase] = useState(() => createSupabaseBrowserClient())

  useEffect(() => {
    if (authErr === "auth" || authErr === "missing_code") {
      toast.error("로그인에 실패했습니다. 다시 시도해 주세요.")
    }
    if (authErr === "config") {
      toast.error(".env에 NEXT_PUBLIC_SUPABASE_URL / ANON_KEY를 설정해 주세요.")
    }
  }, [authErr])

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      if (data.session) {
        router.replace(from)
        router.refresh()
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session) {
        router.replace(from)
        router.refresh()
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [from, router, supabase])

  async function signInWithGoogle() {
    setLoading(true)
    try {
      const redirectUrl = `${window.location.origin}/login?from=${encodeURIComponent(from)}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      })
      if (error) {
        toast.error(error.message)
      }
    } catch {
      toast.error("로그인 요청에 실패했습니다.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>
            Google 계정으로 로그인하여 페이지를 관리합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            type="button"
            className="w-full"
            disabled={loading}
            onClick={() => void signInWithGoogle()}
          >
            {loading ? "연결 중…" : "Google로 계속하기"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Supabase 대시보드에서 Google 로그인 제공자를 켜 두었는지 확인하세요.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
