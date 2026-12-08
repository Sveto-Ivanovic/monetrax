import type { CategoryInformation, CategoryKind } from "../categories/types"
import type { PartialAccount } from "../transactions/types"

export type RuleType =
  | 'LESS_OR_EQUAL'
  | 'GREATER_OR_EQUAL'
  | 'BETWEEN'
  | 'EQUAL'
  | 'LESS'
  | 'GREATER'


  export interface AlertConditionInformation {
  conditionId: string
  categoryId: string
  categoryName: string
  ruleType: RuleType
  limitValueLowOrEqual: number | null
  limitValueHigh: number | null
}


export interface AlertInformation {
  alertId: string
  name: string
  description: string | null
  dateFrom: string
  dateTo: string
  filters: AlertConditionInformation[]
  alertStates: AlertState[]
  breached: boolean
  active: boolean
}
export interface AlertCreateUpdateDeleteResponse {
  msg: string;
  id: string;
}

export type RecurrenceRuleType =
  | "EVERY_WEEK"
  | "EVERY_MONTH"
  | "EVERY_YEAR"
  | "EVERY_SPAN";

export interface AlertRecurrenceRule {
  numberOfOccurrences: number;
  ruleType: RecurrenceRuleType;
  recurrenceNum: number;
}

export interface AlertConditionCreation {
  categoryId: string;
  ruleType: RuleType;
  limitValueLowOrEqual?: number;
  limitValueHigh?: number;
}

export interface AlertCreate {
  name: string;
  description?: string;
  dateFrom: string;
  dateTo: string;
  filtersToCreate: AlertConditionCreation[];
  alertRecurrenceRule?: AlertRecurrenceRule;
}


export interface AlertConditionInformation {
  conditionId: string;
  categoryId: string; 
  categoryName: string;
  ruleType: RuleType;
  limitValueLowOrEqual: number | null;
  limitValueHigh: number | null;
}

export interface AlertState {
  categoryId: string; 
  categoryName: string;
  amount: number;
  numOfTransactions: number;
  avgPerTransaction: number;
}

export interface AlertInformationEnriched {
  alertId: string; 
  name: string;
  description: string | null;
  dateFrom: string; 
  dateTo: string; 
  filters: AlertConditionInformation[];
  alertStates: AlertState[];
  breached: boolean;
  active: boolean;
  accountName: string;
  accountId: string; 
  accountCurrency: string;
}

export interface AllAlertsResponse {
   alerts: AlertInformationEnriched[];
  accounts: PartialAccount[];
  categoryInformationList: CategoryInformation[];
}
