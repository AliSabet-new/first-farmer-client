"use client";

import { useQueryState } from "nuqs";

import {
  AUTH_BACKLINK_PARAM,
  AUTH_INTENT_PARAM,
  sanitizeReturnPath,
} from "@/lib/auth-intent.utils";

export const useAuthIntent = () => {
  const [backlink] = useQueryState(AUTH_BACKLINK_PARAM);
  const [intent] = useQueryState(AUTH_INTENT_PARAM);
  const authIntent = sanitizeReturnPath(backlink ?? intent);

  return { authIntent };
};
