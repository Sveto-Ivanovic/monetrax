import type { AccountInformation } from "../accounts/types"
import type { AlertInformation } from "../alerts/types"
import type { CategoryInformation, CategoryKind } from "../categories/types"

export interface TransactionInformationPart {
  transactionId: string
  name: string
  description: string | null
  amount: number
  currency: string
  categoryType: CategoryKind
  createdAt: string
  categories: string[]
}

export interface ListOfAccountTransactions {
  account: AccountInformation
  transactions: TransactionInformationPart[]
  categoryInformationList: CategoryInformation[]
  listOfProducts: string[]
  alerts: AlertInformation[]
}

export type AdjustmentKind = "DEDUCTION" | "ADDITION";

export type TransactionRecurrenceType = "DAY" | "WEEK" | "MONTH" | "YEAR";

export interface RequestedCategoryInformation {
  categoryId: string;
  name: string;
}

export interface TransactionAdditionalInfoCreate {
  kind: AdjustmentKind;
  label: string;
  amount: number; 
}

export interface TransactionLineItemsCreate {
  productName: string;
  amount: number; 
}

export interface TransactionRecurrenceRule {
  ruleType: TransactionRecurrenceType;
  recurrenceNum: number;
  maxNumOfOccurrencesAllowed?: number | null;
}

export interface TransactionCreate {
  name: string;
  description?: string | null;
  amount: number; 
  currency: string;
  customCreationDate?: string | null; 
  categories: RequestedCategoryInformation[];
  additionalInfo: TransactionAdditionalInfoCreate[];
  lineInformation: TransactionLineItemsCreate[];
  transactionRecurrenceRule?: TransactionRecurrenceRule | null;
}

export interface TransactionCreateUpdateResponse {
  msg: string;
  transactionId: string;
}

export interface PartialAccount {
  accountName: string;
  accountId: string;
}

export interface TransactionInformationEnriched {
  transactionId: string;
  name: string;
  description: string;
  amount: number;
  currency: string;
  categoryType: CategoryKind;
  createdAt: string;
  categories: string[];
  accountName: string;
  accountId: string;
}

export interface TransactionRecurrenceInformationEnriched {
  name: string;
  description: string;
  recurrenceRuleId: string;
  recurrenceUnit: TransactionRecurrenceType;
  intervalCount: number;
  lastRunDate: string;
  maxOccurrences: number;
  occurrencesGenerated: number;
  nextRunDate: string;
  accountName: string;
  accountId: string;
  originalTransactionId: string;
}

export interface TransactionPageResponse {
  accounts: PartialAccount[];
  autoCompleteProducts: string[];
  transactions: TransactionInformationEnriched[];
  recurrenceTransactions: TransactionRecurrenceInformationEnriched[];
  categoryInformationList: CategoryInformation[];
}


export interface TransactionAdditionalInfoInformation {
  transactionInfoId: string;
  kind: AdjustmentKind;
  label: string;
  amount: number;
}

export interface TransactionLineItemsInformation {
  lineItemId: string;
  productName: string;
  amount: number;
}

export interface TransactionInformation {
  transactionId: string;
  name: string;
  description: string;
  amount: number;
  currency: string;
  categoryType: CategoryKind;
  createdAt: string;
  nativeAmount: number;
  conversionFactor: number;
  categories: CategoryInformation[];
  additionalInfo: TransactionAdditionalInfoInformation[];
  lineItemsInformation: TransactionLineItemsInformation[];
  accCurrency: string;
    categoryInformationList: CategoryInformation[];

}

export interface TransactionUpdate {
    name?: string;
    description?: string;
    amount?: number;
    categories?: RequestedCategoryInformation[];
}

export interface RequestedCategoryInformation {
    categoryId: string;
    name: string;
}