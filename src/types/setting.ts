import { z } from "zod";
import { settingSchema } from "@/schemas/setting";
import { Response } from "@/lib/http";

export type SettingPayload = z.infer<typeof settingSchema>;

export type SettingResponse = Response & SettingPayload;
