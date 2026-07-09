export const ticketKeys = {
  all: ["tickets"] as const,
  mine: (page = 0) => [...ticketKeys.all, "mine", page] as const,
  detail: (id: number) => [...ticketKeys.all, "detail", id] as const,
};
