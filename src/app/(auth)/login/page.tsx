"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { AuthButton } from "@/components/auth/auth-button";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthLayout } from "@/components/auth/auth-layout";
import { useAuth } from "@/lib/auth-context";
import { auth } from "@/lib/firebase";
import { AppRoutes } from "@/lib/routes";

const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && !authLoading) {
      router.push(AppRoutes.HOME);
    }
  }, [user, authLoading, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      router.push(AppRoutes.HOME);
    } catch (err) {
      console.error(err);
      const firebaseError = err as { code?: string };
      if (
        firebaseError.code === "auth/invalid-credential" ||
        firebaseError.code === "auth/user-not-found" ||
        firebaseError.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password. Please try again.");
      } else {
        setError("An unexpected error occurred. Please try again later.");
      }
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await signInWithGoogle();
      router.push(AppRoutes.HOME);
    } catch (err) {
      console.error(err);
      setError("Failed to sign in with Google. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-surface-soft">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <AuthLayout>
      <AuthCard
        title="Sign in to manage your wealth"
        subtitle="Access your account to start managing your portfolio today."
        error={error}
        onGoogleSignIn={handleGoogleSignIn}
        isSubmitting={isSubmitting}
      >
        <form className="space-y-stack-md" onSubmit={handleSubmit(onSubmit)}>
          {/* Email field */}
          <AuthInput
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register("email")}
          />

          {/* Password field */}
          <AuthInput
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            disabled={isSubmitting}
            rightElement={
              <Link
                className="font-sans font-medium text-[12px] leading-[16px] text-primary hover:underline"
                href={AppRoutes.FORGOT_PASSWORD}
              >
                Forgot password?
              </Link>
            }
            {...register("password")}
          />

          {/* CTA Button */}
          <AuthButton type="submit" isSubmitting={isSubmitting}>
            Sign In
          </AuthButton>
        </form>

        {/* Navigation Footer */}
        <div className="mt-stack-lg text-center">
          <p className="font-sans text-[14px] leading-[20px] text-on-surface-variant">
            Don&apos;t have an account?{" "}
            <Link
              className="text-primary font-medium hover:underline transition-all"
              href={AppRoutes.REGISTER}
            >
              Create an account
            </Link>
          </p>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
