import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

const PROTECTED = [/^\/dashboard(\/|$)/, /^\/checkout(\/|$)/];
const AUTH_PAGES = /^\/(login|register)$/;

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  let response = NextResponse.next({ request: true });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: true });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (PROTECTED.some((re) => re.test(pathname)) && !user) {
    const redirectTo = request.nextUrl.clone();
    redirectTo.pathname = "/login";
    redirectTo.search = "";
    redirectTo.searchParams.set("next", `${pathname}${search}`);
    const blocked = NextResponse.redirect(redirectTo);
    response.cookies.getAll().forEach((c) => blocked.cookies.set(c));
    return blocked;
  }

  if (AUTH_PAGES.test(pathname) && user) {
    const redirectTo = request.nextUrl.clone();
    redirectTo.pathname = "/dashboard";
    redirectTo.search = "";
    return NextResponse.redirect(redirectTo);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/checkout",
    "/checkout/:path*",
    "/login",
    "/register",
  ],
};
