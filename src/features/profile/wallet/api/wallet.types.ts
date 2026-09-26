export type WalletTransactionType =
  | "DEPOSIT"
  | "WITHDRAW"
  | "PURCHASE"
  | "REFUND"
  | "ADJUSTMENT"
  | "HOLD"
  | "RELEASE"
  | "FORFEIT"
  | "PAYOUT"
  | "BONUS_CREDIT";
export type WalletTransactionStatus = "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";

export type Wallet = {
  id: number;
  balance: number;
  bonusBalance: number;
  creditLimit: number;
  balanceHeld: number;
  availableToSpend: number;
  availableForPromo: number;
  debt: number;
  withdrawable: number;
  currencyCode: string;
  isLocked: boolean;
  lockReason: string | null;
  lockedAt: string | null;
};

export type WalletTransaction = {
  id: number;
  type: WalletTransactionType;
  status: WalletTransactionStatus;
  amount: number | string;
  balanceAfter: number | string | null;
  bonusAfter?: number | string | null;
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
