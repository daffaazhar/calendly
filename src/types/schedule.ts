type ScheduleSlot = {
  startTime: string;
  endTime: string;
};

type ScheduleDay = {
  date: string;
  slots: ScheduleSlot[];
};

export type OrganizerScheduleResponse = {
  organizer: {
    name: string;
    slug: string;
    timeZone: string;
  };
  days: ScheduleDay[];
};
