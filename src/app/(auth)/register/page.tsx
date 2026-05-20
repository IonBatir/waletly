"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ArrowRight, Loader2 } from "lucide-react";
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

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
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
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password,
      );
      // Set the display name for the user
      await updateProfile(userCredential.user, {
        displayName: data.fullName,
      });
      router.push(AppRoutes.HOME);
    } catch (err) {
      console.error(err);
      const firebaseError = err as { code?: string };
      if (firebaseError.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please sign in instead.");
      } else if (firebaseError.code === "auth/weak-password") {
        setError("The password is too weak. Please use a stronger password.");
      } else {
        setError("Failed to create an account. Please try again.");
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
        title="Register to secure your wealth"
        subtitle="Create a personal account to start managing your portfolio today."
        error={error}
        onGoogleSignIn={handleGoogleSignIn}
        isSubmitting={isSubmitting}
      >
        <form className="space-y-stack-md" onSubmit={handleSubmit(onSubmit)}>
          {/* Full Name field */}
          <AuthInput
            id="full_name"
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Enter your legal name"
            error={errors.fullName?.message}
            disabled={isSubmitting}
            {...register("fullName")}
          />

          {/* Email field */}
          <AuthInput
            id="email"
            label="Email Address"
            type="email"
            autoComplete="email"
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
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register("password")}
          />

          {/* CTA Button */}
          <AuthButton type="submit" isSubmitting={isSubmitting}>
            Create Account
            <ArrowRight className="w-4 h-4" />
          </AuthButton>
        </form>

        {/* Navigation Footer */}
        <div className="mt-stack-lg text-center">
          <p className="font-sans text-[14px] leading-[20px] text-on-surface-variant">
            Already have an account?{" "}
            <Link
              className="text-primary font-medium hover:underline transition-all"
              href={AppRoutes.LOGIN}
            >
              Sign in
            </Link>
          </p>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
