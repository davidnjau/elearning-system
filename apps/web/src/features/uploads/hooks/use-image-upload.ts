import { useMutation } from "@tanstack/react-query";

import { uploadImage } from "../../../lib/api-client.js";

export function useImageUpload() {
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return uploadImage({ data: formData });
    },
  });
}
