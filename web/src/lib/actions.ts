"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, clearSession, getSession, writeSession, type Workspace } from "./session";

export type LoginState = { error?: "bad" | "disabled"; username?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!process.env.DEMO_USERNAME || !process.env.DEMO_PASSWORD) return { error: "disabled" };
  const user = String(form.get("username") ?? "").trim();
  const pass = String(form.get("password") ?? "");
  if (!checkCredentials(user, pass)) {
    await new Promise((r) => setTimeout(r, 400)); // slow down guessing
    return { error: "bad", username: user };
  }
  await writeSession({ user });
  redirect("/workspaces");
}

export async function chooseWorkspace(ws: Workspace) {
  const s = await getSession();
  if (!s) redirect("/login");
  await writeSession({ user: s.user, ws });
  redirect(ws === "company" ? "/company" : ws === "gov" ? "/gov" : "/admin");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

export async function setLang(lang: "en" | "ar") {
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
