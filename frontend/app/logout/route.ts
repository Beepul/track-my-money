
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function logout() {
    const cookieStore = await cookies();

    cookieStore.delete("T2M_LOGIN");
    cookieStore.delete("T2M_REFRESH");

    redirect("/signin");
}

export async function GET(request: NextRequest) {
    const response = NextResponse.redirect(
        new URL("/signin", request.url)
    );

    response.cookies.delete("T2M_LOGIN");
    response.cookies.delete("T2M_REFRESH");

    return response;
}
