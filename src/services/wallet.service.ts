import type { WalletTransaction } from "@/src/types/wallet.types";

function wait(ms = 350): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const walletService = {
  async addMoney(amount: number, methodId: string): Promise<WalletTransaction> {
    await wait(500);
    return {
      id: `txn_${Date.now()}`,
      type: "deposit",
      title: `Wallet top up via ${methodId.toUpperCase()}`,
      amount,
      status: "completed",
      createdAt: new Date().toISOString(),
      reference: `DEP-${Math.floor(1000 + Math.random() * 9000)}`,
    };
  },
};
