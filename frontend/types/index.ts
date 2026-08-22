export interface ShapReason {
  featureKey: string;
  featureLabel: string;
  impactScore: number;
  isRiskIncreasing: boolean;
  explanation: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  buyerId: string;
  buyerName: string;
  amount: number;
  issuedDate: string;
  dueDate: string;
  termDays: number;
  status: string;
  daysOverdue: number;
  riskScore: number;
  expectedDaysLate: number;
  priorityScore: number;
  recommendedAction: string;
  actionDetails: string;
  reasons: ShapReason[];
  isResolved?: boolean;
}

export interface SummaryMetrics {
  totalReceivables: number;
  highRiskAmount: number;
  mediumRiskAmount: number;
  lowRiskAmount: number;
  openInvoicesCount: number;
  highRiskInvoicesCount: number;
  averageDSO: number;
  projectedRecoverableLift: number;
  receivablesHealthScore: number;
}

export interface CapitalHealth {
  merchantId: string;
  merchantName: string;
  receivablesHealthScore: number;
  isEligibleForCapital: boolean;
  preApprovedCreditLimit: number;
  interestRateMonthly: number;
  recommendedAction: string;
  riskDrivers: string[];
}
