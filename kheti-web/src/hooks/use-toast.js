import { toast } from "sonner";

export const useToast = () => {
  return {
    toast: (options) => {
      const { title, description, variant = "default" } = options;
      
      if (variant === "destructive") {
        toast.error(title, {
          description,
        });
      } else {
        toast.success(title, {
          description,
        });
      }
    },
  };
};
