"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="bg-gray-700 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-800"
    >
      ← Volver
    </button>
  );
}
