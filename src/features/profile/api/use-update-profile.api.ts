import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

export type UserResponseStatus = "AVAILABLE" | "BUSY";

export type UpdateProfilePayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: File;
  responseStatus?: UserResponseStatus;
  smsNotificationsEnabled?: boolean;
};

type UpdateProfileResponse = {
  status: "success" | "error";
  message: string;
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<UpdateProfileResponse, Error, UpdateProfilePayload>({
    mutationFn: async (payload) => {
      const formData = new FormData();
      if (payload.firstName?.trim()) formData.append("firstName", payload.firstName.trim());
      if (payload.lastName?.trim()) formData.append("lastName", payload.lastName.trim());
      if (payload.email !== undefined) formData.append("email", payload.email);
      if (payload.avatar) formData.append("avatar", payload.avatar);
      if (payload.responseStatus !== undefined) {
        formData.append("responseStatus", payload.responseStatus);
      }
      if (payload.smsNotificationsEnabled !== undefined) {
        formData.append("smsNotificationsEnabled", String(payload.smsNotificationsEnabled));
      }

      return apiForm.patch<UpdateProfileResponse>("/users/profile", { body: formData });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message);
        void queryClient.invalidateQueries({ queryKey: ["profile"] });
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
