export type WalletTransactionType = "DEPOSIT" | "WITHDRAW" | "PURCHASE" | "REFUND" | "ADJUSTMENT";
export type WalletTransactionStatus = "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";

export type Wallet = {
  id: number;
  balance: number;
  currencyCode: string;
  isLocked: boolean;
};

export type WalletTransaction = {
  id: number;
  type: WalletTransactionType;
  status: WalletTransactionStatus;
  amount: string;
  balanceAfter: string | null;
  referenceCode: string | null;
  description: string | null;
  processedAt: string | null;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type WalletApiResponse = { data: Wallet };

export type WalletTransactionsApiResponse = {
  data: { data: WalletTransaction[]; pagination: Pagination };
};

export type WalletTopUpApiResponse = {
  data: {
    outcome: "GATEWAY_REDIRECT";
    paymentPublicId: string;
    token: string;
    gatewayUrl: string;
    amount: number;
  };
};
