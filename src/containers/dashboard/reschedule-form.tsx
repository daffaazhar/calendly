import { Clock } from "iconsax-reactjs";
import { Calendar as CalendarIcon, Loader2Icon } from "lucide-react";
import { useRescheduleBooking } from "@/hooks/use-booking";
import { useModal } from "@/hooks/use-modal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";
import { Button } from "@/components/ui/button";
import { formatDateIso, utcHourMinuteToLocalTime } from "@/lib/date";
import { useSchedule } from "@/hooks/use-schedule";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { addDays } from "date-fns";
import Image from "next/image";
import Loading from "@/components/loading";

export type RescheduleFormProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onClose?: () => void;
  bookingId: string;
  organizerSlug: string;
  startTimeBefore: string;
  endTimeBefore: string;
};

export default function RescheduleForm(props: RescheduleFormProps) {
  const rescheduleMutation = useRescheduleBooking();
  const { data, isLoading } = useSchedule(props.organizerSlug);

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<{
    startTime: string;
    endTime: string;
  } | null>(null);
  const [responseDialogProps, showResponseDialog, hideResponseDialog] =
    useModal<ResponseDialogProps>();

  const selectedDay = data?.days.find(
    (d) => d.date === date?.toLocaleDateString("en-CA")
  );

  function onSubmit() {
    rescheduleMutation.mutate(
      {
        bookingId: props.bookingId,
        startTime: selectedSlot?.startTime!,
        endTime: selectedSlot?.endTime!,
      },
      {
        onSuccess: () => {
          showResponseDialog({
            title: "Success",
            message: "Invitee appointment has been rescheduled successfully.",
            type: "success",
            onClose: () => {
              hideResponseDialog();
              props.onOpenChange(false);
            },
          });
        },
        onError: (error) => {
          showResponseDialog({
            title: "Error",
            message: error.message || "An error occurred while rescheduling.",
            type: "error",
            onClose: () => {
              hideResponseDialog();
              props.onOpenChange(false);
            },
          });
        },
      }
    );
  }

  if (!props.open) return null;

  console.log(selectedSlot);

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
        <DialogContent className="max-w-3xl!">
          <DialogHeader>
            <DialogTitle>Reschedule Form</DialogTitle>
            <DialogDescription>
              Fill out this form to reschedule your invitee appointment.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-y-1">
            <h2 className="text-sm mb-1">
              Step 1. Check your invitee's appointment schedule
            </h2>
            <div className="flex items-center gap-x-2">
              <CalendarIcon className="size-4" />
              <p className="text-sm text-gray-700">
                {formatDateIso(props.startTimeBefore?.split("T")[0])}
              </p>
            </div>
            <div className="flex items-center gap-x-2">
              <Clock className="size-4" />
              <p className="text-sm text-gray-700">
                {utcHourMinuteToLocalTime(props.startTimeBefore?.split("T")[1])}{" "}
                - {utcHourMinuteToLocalTime(props.endTimeBefore?.split("T")[1])}
              </p>
            </div>
          </div>
          <div>
            <h2 className="text-sm mb-1">
              Step 2. Choose your date and time for rescheduling
            </h2>
            <div className="flex gap-x-8 items-start p-4">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(day) => {
                  if (!day) return;
                  setDate(day);
                }}
                disabled={{
                  before: new Date(),
                  after: addDays(new Date(), 13),
                }}
                className="mt-4"
              />
              <div className="grid grid-cols-12 gap-4 flex-1 h-full justify-items-stretch">
                {isLoading ? (
                  <Loading />
                ) : selectedDay?.slots.length === 0 ? (
                  <div className="col-span-12 flex flex-col items-center">
                    <Image
                      src="/empty-illustration.svg"
                      alt="Empty Data"
                      width={500}
                      height={500}
                      className="size-[200px]"
                    />
                    <h3 className="text-lg font-semibold">
                      No schedules available
                    </h3>
                    <p className="text-sm text-light-grey-700">
                      There is no schedules found within selected date.
                    </p>
                  </div>
                ) : (
                  selectedDay?.slots.map((slot) => (
                    <div
                      key={`${slot.startTime}-${slot.endTime}-${Math.random()}`}
                      className={`col-span-4 border rounded-lg py-2 cursor-pointer flex items-center justify-center hover:bg-orange-500 hover:text-white transition ${
                        selectedSlot?.startTime === slot.startTime &&
                        selectedSlot?.endTime === slot.endTime
                          ? "bg-orange-500 text-white"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedSlot({
                          startTime: slot.startTime,
                          endTime: slot.endTime,
                        })
                      }
                    >
                      {utcHourMinuteToLocalTime(slot.startTime.split("T")[1])} -{" "}
                      {utcHourMinuteToLocalTime(slot.endTime.split("T")[1])}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={onSubmit}
              disabled={rescheduleMutation.isPending}
            >
              {rescheduleMutation.isPending && (
                <Loader2Icon className="mr-2 animate-spin" />
              )}
              Submit
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ResponseDialog {...responseDialogProps} />
    </>
  );
}
