import { api } from "@/services/api";

export const uploadService = {
  async drinkImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post<{ url: string }>("/uploads/drink", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.url;
  },
};
