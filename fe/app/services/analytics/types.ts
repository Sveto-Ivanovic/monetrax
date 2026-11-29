export interface FetchedTemplateTest {
    staticDataTotalBalance: MonthlyBalance[];
    staticDataTotalExpenses: MonthlyExpenses[];
    staticDataTotalIncome: MonthlyIncome[];
    totalBalanceByAccount: AccountBalance[];
    latestFiveTransactions: Transaction[];
    categoryAmountsIncome?: CategoryAmounts[];
    categoryAmountsExpense?: CategoryAmounts[];
}

export interface FetchedDashboardAnalyticsData {
    totalBalanceMonthlyList: MonthlyBalance[];
    monthlyExpenses: MonthlyExpenses[];
    monthlyIncomes: MonthlyIncome[];
    accountBalances: AccountBalance[];
    latestTransactions: Transaction[];
    categoryAmountsIncome: CategoryAmounts[];
    categoryAmountsExpense: CategoryAmounts[];
}

export interface MonthlyBalance {
    totalBalance: number;
    currency: string;
    month: string;
}

export interface MonthlyExpenses {
    totalExpenses: number;
    currency: string;
    month: string;
}

export interface MonthlyIncome {
    totalIncome: number;
    currency: string;
    month: string;
}

export interface AccountBalance {
    accountName: string;
    bankNumLast4: string;
    totalBalance: number;
    currency: string;
    id: string;
    institution: string;
}

export interface Transaction {
    transactionName: string;
    dateTimeZone: string;
    amount: number;
    currency: string;
    categories: string[];
    categoryKind: TransactionCategoryKind;
    transactionId?: String;
    accountName?: String;
}

export interface CategoryAmounts {
    categoryName: String;
    categoryKind: TransactionCategoryKind;
    amount: number;
}


export type TransactionCategoryKind = 'EXPENSE' | 'INCOME' | 'TRANSFER_FROM' |
    'TRANSFER_TO' |
    'ADJUSTMENT_PLUS' |
    'ADJUSTMENT_MINUS';



export enum CategoryKind {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE",
  TRANSFER_FROM = "TRANSFER_FROM",
  TRANSFER_TO = "TRANSFER_TO",
  ADJUSTMENT_PLUS = "ADJUSTMENT_PLUS",
  ADJUSTMENT_MINUS = "ADJUSTMENT_MINUS",
}

export interface TransactionInformationPart {
  transactionId: string;     
  name: string;
  description: string;
  amount: number;             
  currency: string;
  categoryType: CategoryKind;
  createdAt: string;         
  categories: string[];
}

export interface CategoryKindAmount {
  categoryKind: CategoryKind;
  amount: number;
  xAxisData: string;          
}

export interface Products {
  productName: string;
  amount: number;
  numberOfPurchases: number;
}

export interface CategoryState {
  categoryName: string;
  categoryId: string;         
  amount: number;
}

export interface CategoryStateComp {
  categoryName: string;
  categoryId: string;         
  categoryKind: CategoryKind;
  amount: number;
}

export interface AnalyticsResponse {
  accountId: string;          
  accountName: string;
  state: number;
  currency: string;

  incomeTotal: number;
  expenseTotal: number;
  net: number;

  income: CategoryKindAmount[];
  expense: CategoryKindAmount[];

  categoryStateListExpense: CategoryState[];
  categoryStateListIncome: CategoryState[];

  transactionInformationPartList: TransactionInformationPart[];
  productsList: Products[];

  mapDateAmountIncome: Record<string, number>;
  mapDateAmountExpense: Record<string, number>;
  mapDateAmountNet: Record<string, number>;

  stringListMapCategoriesByDate: Record<string, CategoryStateComp[]>;
  stringListMapProductByDate: Record<string, Products[]>;
}

export interface AnalyticsRequest {
  dateFrom: string;     
  dateTo: string;       
  accountId?: string;   
}