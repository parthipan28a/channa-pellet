"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * While an online payment is awaiting confirmation (webhook may arrive a few
 * seconds after the checkout callback), refresh the server-rendered order
 * status periodically. Stops automatically after ~2 minutes.
 */
export default function SuccessPoller() {
  const router = useRouter();
  const attemptsRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      attemptsRef.current += 1;
      if (attemptsRef.current > 30) {
        clearInterval(timer);
        return;
      }
      router.refresh();
    }, 4000);
    return () => clearInterval(timer);
  }, [router]);

  return null;
}
