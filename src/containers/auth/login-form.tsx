"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";
import { useRouter } from "next/navigation";
import { loginSchema } from "@/schemas/auth";

export default function LoginForm() {
  const router = useRouter();
  const loginMutation = useLogin();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [responseDialogProps, showResponseDialog] =
    useModal<ResponseDialogProps>();

  function onSubmit(values: z.infer<typeof loginSchema>) {
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        if (data.accessToken) {
          localStorage.setItem("accessToken", data.accessToken);
          router.push("/dashboard");
        }
      },
      onError: (error) => {
        showResponseDialog({
          type: "error",
          title: "Login Failed",
          message: error.message || "An error occurred.",
        });
      },
    });
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="example@gmail.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="********" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            variant="primary"
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full"
          >
            {loginMutation.isPending && (
              <Loader2Icon className="mr-2 animate-spin" />
            )}
            Submit
          </Button>
        </form>
      </Form>

      <ResponseDialog {...responseDialogProps} />
    </>
  );
}
