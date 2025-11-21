"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { bookingSchema } from "@/schemas/booking";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "iconsax-reactjs";
import { formatDateIso, utcHourMinuteToLocalTime } from "@/lib/date";
import { useCreateBooking } from "@/hooks/use-booking";
import { useModal } from "@/hooks/use-modal";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";
import { Loader2Icon } from "lucide-react";

export type InviteeFormProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onClose?: () => void;
  organizerSlug: string;
  startTime: string;
  endTime: string;
};

export default function InviteeForm(props: InviteeFormProps) {
  const bookingMutation = useCreateBooking();
  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      organizerSlug: props.organizerSlug,
      startTime: props.startTime,
      endTime: props.endTime,
      email: "",
      name: "",
    },
  });

  const [responseDialogProps, showResponseDialog] =
    useModal<ResponseDialogProps>();

  function onSubmit(values: z.infer<typeof bookingSchema>) {
    bookingMutation.mutate(values, {
      onSuccess: () => {
        showResponseDialog({
          type: "success",
          title: "Booking Successful",
          message: "Your appointment has been booked successfully.",
          onClose: () => {
            form.reset();
            props.onOpenChange(false);
          },
        });
      },
      onError: (error) => {
        showResponseDialog({
          type: "error",
          title: "Booking Failed",
          message: error.message || "An error occurred.",
          onClose: () => {
            form.reset();
            props.onOpenChange(false);
          },
        });
      },
    });
  }

  if (!props.open) return null;

  return (
    <>
      <Dialog
        open={props.open}
        onOpenChange={(v) => {
          props.onOpenChange(v);
          if (!v) {
            props.onClose?.();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invitee Form</DialogTitle>
            <DialogDescription>
              Fill out this form to schedule your appointment.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-y-1">
            <div className="flex items-center gap-x-2">
              <Calendar className="size-4" />
              <p className="text-sm text-gray-700">
                {formatDateIso(props.startTime?.split("T")[0])}
              </p>
            </div>
            <div className="flex items-center gap-x-2">
              <Clock className="size-4" />
              <p className="text-sm text-gray-700">
                {utcHourMinuteToLocalTime(props.startTime?.split("T")[1])} -{" "}
                {utcHourMinuteToLocalTime(props.endTime?.split("T")[1])}
              </p>
            </div>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <input
                type="hidden"
                {...form.register("organizerSlug", {
                  value: props.organizerSlug,
                })}
              />
              <input
                type="hidden"
                {...form.register("endTime", { value: props.endTime })}
              />
              <input
                type="hidden"
                {...form.register("startTime", { value: props.startTime })}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Input your name"
                        {...field}
                      />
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
              <div className="flex justify-end mt-4">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={bookingMutation.isPending}
                >
                  {bookingMutation.isPending && (
                    <Loader2Icon className="mr-2 animate-spin" />
                  )}
                  Submit
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ResponseDialog {...responseDialogProps} />
    </>
  );
}
