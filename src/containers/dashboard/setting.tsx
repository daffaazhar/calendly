"use client";

import { z } from "zod";
import { useEffect } from "react";
import { Clock } from "iconsax-reactjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { dayKeys } from "@/const/day";
import { useModal } from "@/hooks/use-modal";
import { useFetchSetting, useUpdateSetting } from "@/hooks/use-setting";
import { utcHourMinuteToLocalTime } from "@/lib/date";
import { settingSchema } from "@/schemas/setting";
import Loading from "@/components/loading";
import PageHeading from "@/components/page-heading";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function SettingForm() {
  const { data, isLoading } = useFetchSetting();
  const updateSettingMutation = useUpdateSetting();
  const form = useForm<z.infer<typeof settingSchema>>({
    resolver: zodResolver(settingSchema),
    defaultValues: {
      meetingDurationMinutes: 30,
      bufferBeforeMinutes: 10,
      bufferAfterMinutes: 10,
      minNoticeMinutes: 120,
      workingHours: {
        mon: { enabled: true, start: "", end: "" },
        tue: { enabled: true, start: "", end: "" },
        wed: { enabled: true, start: "", end: "" },
        thu: { enabled: true, start: "", end: "" },
        fri: { enabled: true, start: "", end: "" },
        sat: { enabled: false, start: "", end: "" },
        sun: { enabled: false, start: "", end: "" },
      },
    },
  });

  const [responseDialogProps, showResponseDialog] =
    useModal<ResponseDialogProps>();

  function onSubmit(values: z.infer<typeof settingSchema>) {
    updateSettingMutation.mutate(values, {
      onSuccess: () => {
        showResponseDialog({
          type: "success",
          title: "Organizer Settings Updated",
          message: "Your organizer settings updated successfully.",
        });
      },
      onError: (error) => {
        showResponseDialog({
          type: "error",
          title: "Organizer Settings Update Failed",
          message: error.message || "An error occurred.",
        });
      },
    });
  }

  useEffect(() => {
    if (!data) return;

    const mappedWorkingHours = Object.fromEntries(
      dayKeys.map((day) => {
        const wh = data.workingHours[day];
        if (!wh) {
          return [
            day,
            {
              enabled: false,
              start: "09:00",
              end: "17:00",
            } as (typeof data.workingHours)[(typeof dayKeys)[number]],
          ];
        }

        return [
          day,
          {
            enabled: wh.enabled,
            start: utcHourMinuteToLocalTime(wh.start),
            end: utcHourMinuteToLocalTime(wh.end),
          },
        ];
      })
    );

    form.reset({
      meetingDurationMinutes: data.meetingDurationMinutes,
      bufferBeforeMinutes: data.bufferBeforeMinutes,
      bufferAfterMinutes: data.bufferAfterMinutes,
      minNoticeMinutes: data.minNoticeMinutes,
      workingHours: mappedWorkingHours,
    });
  }, [data, form]);

  return (
    <>
      <div className="flex items-center justify-between">
        <PageHeading
          title="Availability"
          description="Your availability settings for scheduling meetings."
          icon={Clock}
        />
        <Button
          variant="primary"
          type="submit"
          onClick={form.handleSubmit(onSubmit)}
        >
          Save Availability Settings
        </Button>
      </div>
      {isLoading ? (
        <Loading />
      ) : (
        <Form {...form}>
          <form className="grid grid-cols-6 items-start gap-4 mt-8">
            <FormField
              control={form.control}
              name="minNoticeMinutes"
              render={({ field }) => (
                <FormItem className="col-span-3">
                  <FormLabel>Minimum Notice (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 120"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="meetingDurationMinutes"
              render={({ field }) => (
                <FormItem className="col-span-3">
                  <FormLabel>Meeting Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 120"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bufferBeforeMinutes"
              render={({ field }) => (
                <FormItem className="col-span-3">
                  <FormLabel>Buffer before (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 120"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bufferAfterMinutes"
              render={({ field }) => (
                <FormItem className="col-span-3">
                  <FormLabel>Buffer after (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 120"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
          <div className="border border-light-grey-200 rounded-xl mt-4">
            <div className="flex justify-between items-center px-5 py-6">
              <h2 className="text-base text-light-grey-900 font-medium">
                Working Hours
              </h2>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center w-[100px]">
                    Enabled?
                  </TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Start Time (HH:mm)</TableHead>
                  <TableHead>End Time (HH:mm)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dayKeys.map((day) => (
                  <TableRow key={day}>
                    <TableCell className="text-center">
                      <FormField
                        control={form.control}
                        name={`workingHours.${day}.enabled` as const}
                        render={({ field }) => (
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(v) =>
                                field.onChange(Boolean(v))
                              }
                            />
                          </FormControl>
                        )}
                      />
                    </TableCell>

                    <TableCell className="capitalize">
                      {day === "mon"
                        ? "Monday"
                        : day === "tue"
                        ? "Tuesday"
                        : day === "wed"
                        ? "Wednesday"
                        : day === "thu"
                        ? "Thursday"
                        : day === "fri"
                        ? "Friday"
                        : day === "sat"
                        ? "Saturday"
                        : "Sunday"}
                    </TableCell>

                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`workingHours.${day}.start` as const}
                        render={({ field }) => (
                          <FormControl>
                            <Input type="text" {...field} />
                          </FormControl>
                        )}
                      />
                    </TableCell>

                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`workingHours.${day}.end` as const}
                        render={({ field }) => (
                          <FormControl>
                            <Input type="text" {...field} />
                          </FormControl>
                        )}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Form>
      )}

      <ResponseDialog {...responseDialogProps} />
    </>
  );
}
