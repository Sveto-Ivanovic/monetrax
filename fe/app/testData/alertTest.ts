import type { AllAlertsResponse } from "~/services/alerts/types";


export const allAlertsResponse: AllAlertsResponse = {
  alerts: [
    // Active, not breached, LESS_OR_EQUAL
    {
      alertId: "f0000000-0001-4000-8000-000000000001",
      name: "Groceries budget",
      description: "Keep monthly grocery spending at or below 400",
      dateFrom: "2026-12-01T00:00:00+01:00",
      dateTo: "2026-12-31T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0001-4000-8000-000000000001",
          categoryId: "c0000000-0001-4000-8000-000000000001",
          categoryName: "Groceries",
          ruleType: "LESS_OR_EQUAL",
          limitValueLowOrEqual: 400,
          limitValueHigh: null,
        },
      ],
      alertStates: [
        {
          categoryId: "c0000000-0001-4000-8000-000000000001",
          categoryName: "Groceries",
          amount: 212.45,
          numOfTransactions: 9,
          avgPerTransaction: 23.61,
        },
      ],
      breached: false,
      active: true,
      accountName: "Main Checking",
      accountId: "a1b2c3d4-0001-4a5b-8c9d-111111111111",
    },

    // Active, breached, LESS_OR_EQUAL
    {
      alertId: "f0000000-0002-4000-8000-000000000002",
      name: "Dining out limit",
      description: "Do not spend more than 150 on restaurants",
      dateFrom: "2026-12-01T00:00:00+01:00",
      dateTo: "2026-12-31T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0002-4000-8000-000000000002",
          categoryId: "c0000000-0002-4000-8000-000000000002",
          categoryName: "Dining Out",
          ruleType: "LESS_OR_EQUAL",
          limitValueLowOrEqual: 150,
          limitValueHigh: null,
        },
      ],
      alertStates: [
        {
          categoryId: "c0000000-0002-4000-8000-000000000002",
          categoryName: "Dining Out",
          amount: 187.9,
          numOfTransactions: 7,
          avgPerTransaction: 26.84,
        },
      ],
      breached: true,
      active: true,
      accountName: "Visa Credit Card",
      accountId: "a1b2c3d4-0003-4a5b-8c9d-333333333333",
    },

    // BETWEEN with both limits, not breached
    {
      alertId: "f0000000-0003-4000-8000-000000000003",
      name: "Transport range",
      description: "Transport spending between 80 and 200",
      dateFrom: "2026-12-01T00:00:00+01:00",
      dateTo: "2026-12-31T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0003-4000-8000-000000000003",
          categoryId: "c0000000-0003-4000-8000-000000000003",
          categoryName: "Transport",
          ruleType: "BETWEEN",
          limitValueLowOrEqual: 80,
          limitValueHigh: 200,
        },
      ],
      alertStates: [
        {
          categoryId: "c0000000-0003-4000-8000-000000000003",
          categoryName: "Transport",
          amount: 134.2,
          numOfTransactions: 12,
          avgPerTransaction: 11.18,
        },
      ],
      breached: false,
      active: true,
      accountName: "Main Checking",
      accountId: "a1b2c3d4-0001-4a5b-8c9d-111111111111",
    },

    // GREATER_OR_EQUAL (savings goal)
    {
      alertId: "f0000000-0004-4000-8000-000000000004",
      name: "Savings target",
      description: "Deposit at least 500 into savings",
      dateFrom: "2026-12-01T00:00:00+01:00",
      dateTo: "2026-12-31T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0004-4000-8000-000000000004",
          categoryId: "c0000000-0007-4000-8000-000000000007",
          categoryName: "Savings Deposits",
          ruleType: "GREATER_OR_EQUAL",
          limitValueLowOrEqual: 500,
          limitValueHigh: null,
        },
      ],
      alertStates: [
        {
          categoryId: "c0000000-0007-4000-8000-000000000007",
          categoryName: "Savings Deposits",
          amount: 350,
          numOfTransactions: 2,
          avgPerTransaction: 175,
        },
      ],
      breached: false,
      active: true,
      accountName: "Savings",
      accountId: "a1b2c3d4-0002-4a5b-8c9d-222222222222",
    },

    // Multiple filters + multiple states, EQUAL / LESS / GREATER mix
    {
      alertId: "f0000000-0005-4000-8000-000000000005",
      name: "Multi-category alert",
      description: "Several conditions in one alert",
      dateFrom: "2026-11-01T00:00:00+01:00",
      dateTo: "2026-11-30T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0005-4000-8000-000000000005",
          categoryId: "c0000000-0005-4000-8000-000000000005",
          categoryName: "Utilities",
          ruleType: "EQUAL",
          limitValueLowOrEqual: 120,
          limitValueHigh: null,
        },
        {
          conditionId: "d0000000-0006-4000-8000-000000000006",
          categoryId: "c0000000-0006-4000-8000-000000000006",
          categoryName: "Shopping",
          ruleType: "LESS",
          limitValueLowOrEqual: 50,
          limitValueHigh: null,
        },
        {
          conditionId: "d0000000-0007-4000-8000-000000000007",
          categoryId: "c0000000-0004-4000-8000-000000000004",
          categoryName: "Entertainment",
          ruleType: "GREATER",
          limitValueLowOrEqual: 10,
          limitValueHigh: null,
        },
      ],
      alertStates: [
        {
          categoryId: "c0000000-0005-4000-8000-000000000005",
          categoryName: "Utilities",
          amount: 120,
          numOfTransactions: 1,
          avgPerTransaction: 120,
        },
        {
          categoryId: "c0000000-0006-4000-8000-000000000006",
          categoryName: "Shopping",
          amount: 72.5,
          numOfTransactions: 3,
          avgPerTransaction: 24.17,
        },
        {
          categoryId: "c0000000-0004-4000-8000-000000000004",
          categoryName: "Entertainment",
          amount: 0,
          numOfTransactions: 0,
          avgPerTransaction: 0,
        },
      ],
      breached: true,
      active: true,
      accountName: "Visa Credit Card",
      accountId: "a1b2c3d4-0003-4a5b-8c9d-333333333333",
    },

    // Inactive, open-ended (dateTo null), no states yet
    {
      alertId: "f0000000-0006-4000-8000-000000000006",
      name: "Disabled utilities cap",
      description: null,
      dateFrom: "2026-06-01T00:00:00+02:00",
      dateTo: "2026-12-31T23:59:59+01:00",
      filters: [
        {
          conditionId: "d0000000-0008-4000-8000-000000000008",
          categoryId: "c0000000-0005-4000-8000-000000000005",
          categoryName: "Utilities",
          ruleType: "LESS_OR_EQUAL",
          limitValueLowOrEqual: 250,
          limitValueHigh: null,
        },
      ],
      alertStates: [],
      breached: false,
      active: false,
      accountName: "Main Checking",
      accountId: "a1b2c3d4-0001-4a5b-8c9d-111111111111",
    },

    // Edge case: empty filters, null accountName, very long name
    {
      alertId: "f0000000-0007-4000-8000-000000000007",
      name: "Edge case alert with a really long name to test text overflow and wrapping in the UI",
      description: null,
      dateFrom: "2026-12-01T00:00:00Z",
      dateTo: "2026-12-31T23:59:59Z",
      filters: [],
      alertStates: [],
      breached: false,
      active: true,
      accountName: 'Main Checking',
      accountId: "a1b2c3d4-0002-4a5b-8c9d-222222222222",
    },
  ],

  // Accounts available to pick from (includes one with no alerts)
  accounts: [
    { accountName: "Main Checking", accountId: "a1b2c3d4-0001-4a5b-8c9d-111111111111" },
    { accountName: "Savings", accountId: "a1b2c3d4-0002-4a5b-8c9d-222222222222" },
    { accountName: "Visa Credit Card", accountId: "a1b2c3d4-0003-4a5b-8c9d-333333333333" },
    { accountName: "Cash Wallet", accountId: "a1b2c3d4-0004-4a5b-8c9d-444444444444" },
  ],

  // Categories available for filters (all kinds, default + custom)
  categoryInformationList: [
    {
      categoryId: "c0000000-0001-4000-8000-000000000001",
      categoryType: "EXPENSE",
      name: "Groceries",
      description: "Supermarkets and food shopping",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0002-4000-8000-000000000002",
      categoryType: "EXPENSE",
      name: "Dining Out",
      description: "Restaurants, cafes and takeaway",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0003-4000-8000-000000000003",
      categoryType: "EXPENSE",
      name: "Transport",
      description: "Fuel, public transport, taxis",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0004-4000-8000-000000000004",
      categoryType: "EXPENSE",
      name: "Entertainment",
      description: "Movies, games, subscriptions",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0005-4000-8000-000000000005",
      categoryType: "EXPENSE",
      name: "Utilities",
      description: "Electricity, water, internet",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0006-4000-8000-000000000006",
      categoryType: "EXPENSE",
      name: "Shopping",
      description: null,
      defaultCategory: false,
    },
    {
      categoryId: "c0000000-0007-4000-8000-000000000007",
      categoryType: "TRANSFER_TO",
      name: "Savings Deposits",
      description: "Money moved into savings accounts",
      defaultCategory: false,
    },
    {
      categoryId: "c0000000-0008-4000-8000-000000000008",
      categoryType: "INCOME",
      name: "Salary",
      description: "Monthly salary",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0009-4000-8000-000000000009",
      categoryType: "INCOME",
      name: "Side Hustle",
      description: null,
      defaultCategory: false,
    },
    {
      categoryId: "c0000000-0010-4000-8000-000000000010",
      categoryType: "TRANSFER_FROM",
      name: "Transfer In",
      description: "Incoming transfers between your accounts",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0011-4000-8000-000000000011",
      categoryType: "TRANSFER_TO",
      name: "Transfer Out",
      description: "Outgoing transfers between your accounts",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0012-4000-8000-000000000012",
      categoryType: "ADJUSTMENT_PLUS",
      name: "Balance Adjustment (+)",
      description: "Manual balance correction, increase",
      defaultCategory: true,
    },
    {
      categoryId: "c0000000-0013-4000-8000-000000000013",
      categoryType: "ADJUSTMENT_MINUS",
      name: "Balance Adjustment (-)",
      description: "Manual balance correction, decrease",
      defaultCategory: true,
    },
  ],
};