import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

type UpdateProfilePayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: File;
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
      if (payload.firstName !== undefined) formData.append("firstName", payload.firstName);
      if (payload.lastName !== undefined) formData.append("lastName", payload.lastName);
      if (payload.email !== undefined) formData.append("email", payload.email);
      if (payload.avatar) formData.append("avatar", payload.avatar);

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
