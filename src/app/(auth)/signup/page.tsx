import Link from "next/link";
import { AuthForm } from "../AuthForm";

export default function SignupPage() {
  return (
    <>
      <div className="mb-6 flex flex-col items-center text-center">
        <h1 className="text-3xl font-black">Create your account</h1>
        <p className="mt-2 text-ink-soft">Choose a username that keeps your real name private.</p>
      </div>
      <AuthForm mode="signup" />
      <p className="mt-6 text-center text-sm font-bold text-ink-soft">
        Have an account?{" "}
        <Link href="/login" className="text-sky-dark">
          Log in
        </Link>
      </p>
    </>
  );
}
