"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { useRegister } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";
import { Loader2Icon } from "lucide-react";
import { registerSchema } from "@/schemas/auth";

export default function RegisterForm() {
  const registerMutation = useRegister();
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  const [responseDialogProps, showResponseDialog] =
    useModal<ResponseDialogProps>();

  function onSubmit(values: z.infer<typeof registerSchema>) {
    registerMutation.mutate(values, {
      onSuccess: (_) => {
        showResponseDialog({
          type: "success",
          title: "Registration Successful",
          message: "You have registered successfully. Please log in.",
          to: "/auth/login",
        });
      },
      onError: (error) => {
        showResponseDialog({
          type: "error",
          title: "Registration Failed",
          message: error.message || "An error occurred.",
        });
      },
    });
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <input type="hidden" {...form.register("timeZone")} />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input type="text" placeholder="Your name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            className="w-full"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending && (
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
