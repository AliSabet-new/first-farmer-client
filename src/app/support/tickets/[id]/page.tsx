import { TicketDetailPageView } from "@/features/tickets/components/ticket-detail-page.view";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SupportTicketDetailPage({ params }: Props) {
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isFinite(ticketId) || ticketId <= 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
        تیکت نامعتبر است.
      </div>
    );
  }

  return <TicketDetailPageView ticketId={ticketId} />;
}
