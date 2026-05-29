"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function useDataFromUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id") || "default";
  const type = searchParams.get("type") || "default";
  const idUser = searchParams.get("id_user") || "default"
  const idChapter = searchParams.get("id_chapter") || "default"
  const difficulty = searchParams.get("difficulty") || "default"
  const idYear = searchParams.get("id_year") || "default"
  const varNumber = searchParams.get("var") ? Number(searchParams.get("var")) : undefined;

  const updateId = (newId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("id", newId);
    router.push(`?${params.toString()}`);
  };

  const updateType = (newType: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("type", newType);
    router.push(`?${params.toString()}`);
  };

  const updateIdUser = (newIdUser: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("id_user", newIdUser);
    router.push(`?${params.toString()}`);
  };

  return {
    id, updateId,
    type, updateType,
    idUser, updateIdUser,
    idChapter, idYear, difficulty, varNumber
  };
}
