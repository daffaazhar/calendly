"use client";

import { MenuBoard, SearchNormal1 } from "iconsax-reactjs";
import PageHeading from "@/components/page-heading";
import { useTable } from "@/hooks/use-table";
import { Input } from "@/components/ui/input";
import DataTable, { Column } from "@/components/data-table";
import { Booking } from "@/types/booking";
import {
  useCancelBooking,
  useConfirmBooking,
  useFetchBooking,
} from "@/hooks/use-booking";
import Loading from "@/components/loading";
import {
  formatDateIso,
  formatUtcDateTimeToLocal,
  utcHourMinuteToLocalTime,
} from "@/lib/date";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import RescheduleForm, { RescheduleFormProps } from "./reschedule-form";
import ConfirmationDialog, {
  ConfirmationDialogProps,
} from "@/components/confirmation-dialog";
import ResponseDialog, {
  ResponseDialogProps,
} from "@/components/response-dialog";

export default function Dashboard() {
  const ctl = useTable({ page: 1, perPage: 10, search: "" });
  const { data, isLoading } = useFetchBooking({
    page: ctl.page,
    pageSize: ctl.perPage,
    status: ctl.search,
  });
  const confirmMutation = useConfirmBooking();
  const cancelMutation = useCancelBooking();

  const [rescheduleFormProps, showRescheduleForm] =
    useModal<RescheduleFormProps>();
  const [
    confirmationDialogProps,
    showConfirmationDialog,
    hideConfirmationDialog,
  ] = useModal<ConfirmationDialogProps>();
  const [responseDialogProps, showResponseDialog, hideResponseDialog] =
    useModal<ResponseDialogProps>();

  function onConfirmAction(bookingId: string) {
    confirmMutation.mutate(
      {
        bookingId,
      },
      {
        onSuccess: () => {
          showResponseDialog({
            type: "success",
            title: "Booking Confirmed",
            message: "The booking has been successfully confirmed.",
            onClose: () => {
              hideResponseDialog();
              hideConfirmationDialog();
            },
          });
        },
        onError: (error) => {
          showResponseDialog({
            type: "error",
            title: "Confirmation Failed",
            message: error.message || "An error occurred.",
            onClose: () => {
              hideResponseDialog();
              hideConfirmationDialog();
            },
          });
        },
      }
    );
  }

  function onCancelAction(bookingId: string) {
    cancelMutation.mutate(
      {
        bookingId,
      },
      {
        onSuccess: () => {
          showResponseDialog({
            type: "success",
            title: "Booking Cancelled",
            message: "The booking has been successfully cancelled.",
            onClose: () => {
              hideResponseDialog();
              hideConfirmationDialog();
            },
          });
        },
        onError: (error) => {
          showResponseDialog({
            type: "error",
            title: "Cancellation Failed",
            message: error.message || "An error occurred.",
            onClose: () => {
              hideResponseDialog();
              hideConfirmationDialog();
            },
          });
        },
      }
    );
  }

  function getActionsForStatus(row: any) {
    const commonReschedule = {
      label: "Reschedule",
      size: "sm" as "sm",
      onClick: () =>
        showRescheduleForm({
          bookingId: row.id,
          organizerSlug: data?.organizer.publicSlug,
          startTimeBefore: row.startTime,
          endTimeBefore: row.endTime,
        }),
    };

    const confirmAction = {
      label: "Confirm",
      variant: "success",
      size: "sm" as "sm",
      onClick: () =>
        showConfirmationDialog({
          action: "Confirm",
          onAction: () => onConfirmAction(row.id),
        }),
    };

    const cancelAction = {
      label: "Cancel",
      variant: "destructive",
      size: "sm" as "sm",
      onClick: () =>
        showConfirmationDialog({
          action: "Cancel",
          onAction: () => onCancelAction(row.id),
        }),
    };

    switch (row.status) {
      case "PENDING":
        return [confirmAction, cancelAction, commonReschedule];
      case "CONFIRMED":
        return [cancelAction, commonReschedule];
      default:
        return [];
    }
  }

  const columns: Column<Booking>[] = [
    {
      header: "",
      width: 50,
      align: "left",
      cell: (_, idx) => (
        <p className="text-center text-xs">
          {(ctl.page - 1) * ctl.perPage + (idx + 1)}
        </p>
      ),
    },
    {
      header: "Name",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {row.inviteeName}
        </p>
      ),
    },
    {
      header: "Email",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {row.inviteeEmail}
        </p>
      ),
    },
    {
      header: "Date",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {formatDateIso(row.startTime.split("T")[0])}
        </p>
      ),
    },
    {
      header: "Start Time",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {utcHourMinuteToLocalTime(row.startTime.split("T")[1])}
        </p>
      ),
    },
    {
      header: "End Time",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {utcHourMinuteToLocalTime(row.endTime.split("T")[1])}
        </p>
      ),
    },
    {
      header: "Status",
      cell: (row) => {
        if (row.status === "PENDING")
          return <Badge variant={"pending"}>{row.status}</Badge>;
        if (row.status === "CONFIRMED")
          return <Badge variant={"confirmed"}>{row.status}</Badge>;
        if (row.status === "FINISHED")
          return <Badge variant={"finished"}>{row.status}</Badge>;
        if (row.status === "CANCELLED")
          return <Badge variant={"cancelled"}>{row.status}</Badge>;
      },
    },
    {
      header: "Created At",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {formatUtcDateTimeToLocal(row.createdAt)}
        </p>
      ),
    },
    {
      header: "Updated At",
      cell: (row) => (
        <p className="text-sm text-light-grey-900 font-medium">
          {formatUtcDateTimeToLocal(row.updatedAt)}
        </p>
      ),
    },
    {
      header: "Action",
      cell: (row) => (
        <div className="flex items-center gap-x-2">
          {getActionsForStatus(row).map((btn, i) => (
            <Button key={i} {...btn}>
              {btn.label}
            </Button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Dashboard"
        description="A visual interface displaying data and insights clearly."
        icon={MenuBoard}
      />
      {isLoading ? (
        <Loading />
      ) : (
        <>
          <div className="p-5 flex flex-col sm:flex-row items-center gap-5 bg-light-grey-100 border border-light-grey-300 mt-5 rounded-lg">
            <div className="text-center sm:text-left sm:pb-0 sm:pr-5 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-light-grey-200">
              <p className="text-xs text-light-grey-700 mb-1">Total Meetings</p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {data?.meta.total}
              </h2>
            </div>
            <div className="text-center sm:text-left sm:pb-0 sm:pr-5 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-light-grey-200">
              <p className="text-xs text-light-grey-700 mb-1">
                Pending Meetings
              </p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {data?.meta.summary.PENDING}
              </h2>
            </div>
            <div className="text-center sm:text-left sm:pb-0 sm:pr-5 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-light-grey-200">
              <p className="text-xs text-light-grey-700 mb-1">
                Confirmed Meetings
              </p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {data?.meta.summary.CONFIRMED}
              </h2>
            </div>
            <div className="text-center sm:text-left sm:pb-0 sm:pr-5 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-light-grey-200">
              <p className="text-xs text-light-grey-700 mb-1">
                Cancelled Meetings
              </p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {data?.meta.summary.CANCELLED}
              </h2>
            </div>
            <div className="text-center sm:text-left sm:pb-0 sm:pr-5 border-b-[1.5px] sm:border-b-0 sm:border-r-[1.5px] border-light-grey-200">
              <p className="text-xs text-light-grey-700 mb-1">
                Finished Meetings
              </p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {data?.meta.summary.FINISHED}
              </h2>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-xs text-light-grey-700 mb-1">
                Your Calendly Link
              </p>
              <h2 className="font-semibold text-sm text-light-grey-900">
                {window.location.protocol}//
                {window.location.host}/u/{data?.organizer.publicSlug}
              </h2>
            </div>
          </div>

          <div className="mt-5">
            <div className="border border-light-grey-200 rounded-xl">
              <div className="flex justify-between items-center px-5 py-6">
                <h2 className="text-base text-light-grey-900 font-medium">
                  Appointment List
                </h2>
                <div className="relative">
                  <SearchNormal1
                    color="#99A1B7"
                    className="size-4 absolute top-1/2 -translate-y-1/2 left-3"
                  />
                  <Input
                    className="w-56 px-9 py-2.5"
                    placeholder="Search appointments"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <DataTable<Booking>
                  data={data?.items || []}
                  columns={columns}
                  page={ctl.page}
                  perPage={ctl.perPage}
                  onPageChange={ctl.setPage}
                  onPerPageChange={ctl.setPerPage}
                  getRowKey={(row) => row?.id}
                />
              </div>
            </div>
          </div>
        </>
      )}

      <RescheduleForm {...rescheduleFormProps} />
      <ConfirmationDialog {...confirmationDialogProps} />
      <ResponseDialog {...responseDialogProps} />
    </>
  );
}
