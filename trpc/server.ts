// src/trpc/server.ts
import "server-only";

import { createHydrationHelpers } from "@trpc/react-query/rsc";
import { headers } from "next/headers";
import { cache } from "react";


import { createQueryClient } from "./query-client";
import { createTRPCContext } from "../server/trpc";
import { AppRouter, createCaller } from "../server";

const createContext = cache(async () => {
  // ✅ 修正 1: 加上 await
  const heads = new Headers(await headers());
  heads.set("x-trpc-source", "rsc");

  return createTRPCContext({
    headers: heads,
  });
});

const getQueryClient = cache(createQueryClient);

// ✅ 修正 2: 這裡使用上面匯入的 createCaller
const caller = createCaller(createContext);

export const { trpc: api, HydrateClient } = createHydrationHelpers<AppRouter>(
  caller,
  getQueryClient
);
