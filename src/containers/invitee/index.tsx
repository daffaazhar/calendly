"use client";

import Image from "next/image";
import { useState } from "react";
import { addDays } from "date-fns";
import { Clock } from "iconsax-reactjs";
import { useSchedule } from "@/hooks/use-schedule";
import { Calendar } from "@/components/ui/calendar";
import { BROWSER_TZ, getTimeZone, utcHourMinuteToLocalTime } from "@/lib/date";
import Loading from "@/components/loading";
import { useModal } from "@/hooks/use-modal";
import InviteeForm, { InviteeFormProps } from "./form";

export default function Invitee({ slug }: { slug: string }) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { data, isLoading } = useSchedule(slug);
  const [inviteeFormProps, showInviteeForm] = useModal<InviteeFormProps>();

  const selectedDay = data?.days.find(
    (d) => d.date === date?.toLocaleDateString("en-CA")
  );

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="p-8">
          <div className="flex items-start gap-x-24">
            <div>
              <div className="flex items-center gap-x-2">
                <Image
                  src="/logo.svg"
                  alt="Logo Kasir Pintar"
                  width={750}
                  height={750}
                  className="w-8"
                />
                <h1 className="font-semibold text-lg">Calendly</h1>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-x-4 mb-4">
                <Image
                  src={`https://ui-avatars.com/api/?name=Daffa+Azhar&background=5D4037&color=FFF`}
                  alt="Avatar"
                  height={300}
                  width={300}
                  className="size-12 rounded-full"
                />
                <h1 className="text-xl font-medium">{data?.organizer.name}</h1>
              </div>
              <h2 className="text-xl font-medium mb-4">
                Booking Online Meeting
              </h2>
              <div className="flex items-center gap-x-4">
                <Clock className="size-4" />
                <p className="text-sm">30 Minutes Appointment</p>
              </div>
            </div>
          </div>
          <div className="border border-gray-300 rounded-lg mt-8 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base">Select an appointment time</h2>
              <p>
                (GMT {getTimeZone()}) {BROWSER_TZ}
              </p>
            </div>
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
                {selectedDay?.slots.length === 0 ? (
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
                      className="col-span-3 border rounded-lg py-4 cursor-pointer flex items-center justify-center hover:bg-orange-500 hover:text-white transition"
                      onClick={() =>
                        showInviteeForm({
                          organizerSlug: slug,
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
        </div>
      )}

      <InviteeForm {...inviteeFormProps} />
    </>
  );
}
