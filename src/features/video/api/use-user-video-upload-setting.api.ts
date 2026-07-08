"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

type UserVideoUploadSettingResponse = {
  status: "success" | "error";
  data?: {
    key: string;
    value: {
      enabled: boolean;
    };
  };
};

export const userVideoUploadSettingQueryKey = ["platform-settings", "user_video_upload"] as const;

export const fetchUserVideoUploadEnabled = async (): Promise<boolean> => {
  const res = await api.get<UserVideoUploadSettingResponse>("/platform-settings/user_video_upload");
  return res.status === "success" && Boolean(res.data?.value?.enabled);
};

export const useUserVideoUploadSetting = () => {
  const query = useQuery({
    queryKey: userVideoUploadSettingQueryKey,
    queryFn: fetchUserVideoUploadEnabled,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  return {
    enabled: query.data ?? false,
    isLoading: query.isLoading,
  };
};
