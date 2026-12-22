"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

type GuardStatus = "loading" | "authorized" | "denied" | "error";

export default function JournalAdminGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<GuardStatus>("loading");

  useEffect(() => {
    let active = true;

    const requestedPath = `${window.location.pathname}${window.location.search}`;
    const loginUrl = `/login?redirect=${encodeURIComponent(requestedPath)}`;

    async function checkAdminAccess() {
      try {
        const res = await api.get("/user/me");

        if (!active) return;

        if (!res.data?.success || !res.data?.user) {
          setStatus("denied");
          router.replace(loginUrl);
          return;
        }

        if (res.data.user.isAdmin !== true) {
          setStatus("denied");
          router.replace("/dashboard");
          return;
        }

        setStatus("authorized");
      } catch (error: unknown) {
        if (!active) return;

        const statusCode =
          typeof error === "object" &&
          error !== null &&
          "response" in error
            ? (error as { response?: { status?: number } }).response?.status
            : undefined;

        if (statusCode === 401) {
          setStatus("denied");
          router.replace(loginUrl);
        } else if (statusCode === 403) {
          setStatus("denied");
          router.replace("/dashboard");
        } else {
          setStatus("error");
        }
      }
    }

    checkAdminAccess();

    return () => {
      active = false;
    };
  }, [router]);

  if (status === "loading" || status === "denied") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500">Verifying administrator access...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6">
        <p className="text-center text-gray-600 dark:text-gray-300">
          We could not verify your administrator access.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-[#39358c] px-5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Try again
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
