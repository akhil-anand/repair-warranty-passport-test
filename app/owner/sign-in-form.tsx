"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { signIn } from "@/app/actions";

function SignInButton() {
  const { pending } = useFormStatus();
  return <button className="button primary" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>;
}

export function SignInForm({ failed }: { failed: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <form action={signIn} className="form owner-form">
      {failed && <p className="notice error" role="alert">The password was incorrect.</p>}
      <label htmlFor="owner-password">Owner password</label>
      <div className="owner-password">
        <input id="owner-password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required maxLength={1024} />
        <button className="button secondary" type="button" aria-controls="owner-password" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <SignInButton />
    </form>
  );
}

