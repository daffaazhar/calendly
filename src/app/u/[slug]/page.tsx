import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/http";
import { OrganizerScheduleResponse } from "@/types/schedule";
import Invitee from "@/containers/invitee";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const qc = new QueryClient();

  await qc.prefetchQuery({
    queryKey: ["schedule", slug],
    queryFn: () =>
      apiFetch<OrganizerScheduleResponse>(
        `/api/schedule/${encodeURIComponent(slug as string)}`,
        { method: "GET" }
      ),
  });

  return (
    <HydrationBoundary state={dehydrate(qc)}>
      <Invitee slug={slug} />
    </HydrationBoundary>
  );
}
