"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { Button, Field } from "@/components/ui";
import { login, signup, type AuthState } from "./actions";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "signup" ? signup : login, {});
  const [visible, setVisible] = useState(false);
  const [username, setUsername] = useState("");
  const [age, setAge] = useState("");
  const [agree, setAgree] = useState(false);
  const signupMode = mode === "signup";
  const Visibility = visible ? EyeOff : Eye;

  return (
    <form action={action} className="space-y-4">
      <Field
        label={signupMode ? "Username (3–20 letters, numbers or _)" : "Username"}
        name="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={20}
        pattern={signupMode ? "[A-Za-z0-9_]{3,20}" : undefined}
      />
      <div className="relative [&_input]:pr-14">
        <Field
          label={signupMode ? "Password (at least 8 characters)" : "Password"}
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={signupMode ? "new-password" : "current-password"}
          minLength={signupMode ? 8 : undefined}
          required
        />
        <button
          type="button"
          className="absolute bottom-1 right-1 grid size-11 place-items-center rounded-full text-ink-soft"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          <Visibility size={20} />
        </button>
      </div>
      {mode === "signup" && (
        <>
          <fieldset>
            <legend className="mb-1 text-sm font-bold text-ink-soft">How old are you?</legend>
            <div className="grid grid-cols-3 gap-2">
              {[
                ["under13", "Under 13"],
                ["13-17", "13–17"],
                ["18+", "18+"],
              ].map(([v, l]) => (
                <label
                  key={v}
                  className="cursor-pointer rounded-2xl border-2 border-line px-2 py-3 text-center font-extrabold has-[:checked]:border-sky has-[:checked]:bg-sky-soft has-[:checked]:text-sky-dark"
                >
                  <input
                    type="radio"
                    name="age"
                    value={v}
                    checked={age === v}
                    onChange={() => setAge(v)}
                    className="sr-only"
                    required
                  />
                  {l}
                </label>
              ))}
            </div>
          </fieldset>
          <input
            type="hidden"
            name="tz"
            value={Intl.DateTimeFormat().resolvedOptions().timeZone}
            suppressHydrationWarning
          />
          <label className="flex items-start gap-2 text-sm text-ink">
            <input
              type="checkbox"
              name="agree"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              required
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-brand)]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-bold text-sky-dark">
                Terms
              </Link>
              , including the community rules (zero tolerance for abuse), and the{" "}
              <Link href="/privacy" target="_blank" className="font-bold text-sky-dark">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl bg-coral-soft px-3 py-2 text-sm font-bold text-coral-dark">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "One sec…" : mode === "signup" ? "Create account" : "Log in"}
      </Button>
    </form>
  );
}
