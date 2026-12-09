import type {
    ListOfAccountTransactions, TransactionInformationPart, TransactionCreate,
    TransactionCreateUpdateResponse,
    TransactionPageResponse,
    TransactionUpdate,
    TransactionInformation
} from "./types";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { FetchError } from "ofetch";
import { toValue, type MaybeRef } from 'vue'


export function accountTransactionManagementApi() {

    const { $customFetch } = useNuxtApp()

    const api = {
        createTrans: (req: TransactionCreate, account_id: string) => $customFetch<TransactionCreateUpdateResponse>(`/transactions/account/${account_id}/transaction/create`, {
            method: 'POST',
            body: req,
            credentials: 'omit'
        }),
        getAccTransactions: (account_id: string) => $customFetch<ListOfAccountTransactions>(`/transactions/account/${account_id}/fetch`, {
            method: 'GET',
            credentials: 'omit'
        }),
        deleteTransaction: (transactionId: string) => $customFetch<TransactionCreateUpdateResponse>(`/transactions/transaction/${transactionId}/delete`, {
            method: 'DELETE',
            credentials: 'omit'
        }),
        getTransactions: () => $customFetch<TransactionPageResponse>(`/transactions/page/fetch`, {
            method: 'GET',
            credentials: 'omit'
        }),
        getTransaction: (transactionId: string) => $customFetch<TransactionInformation>(`/transactions/transaction/` + transactionId + '/fetch', {
            method: 'GET',
            credentials: 'omit'
        }),
        updateTrans: (req: TransactionUpdate, transactionId: string) => $customFetch<TransactionCreateUpdateResponse>(`/transactions/transaction/${transactionId}/update`, {
            method: 'PUT',
            body: req,
            credentials: 'omit'
        }),
    }

    function createTransaction() {
        return useMutation<
            TransactionCreateUpdateResponse,
            FetchError,
            { req: TransactionCreate; account_id: string }
        >({
            mutationKey: ['create', 'transaction'],
            mutationFn: (vars) => api.createTrans(vars.req, vars.account_id),
        })
    }

    function fetchAccountTransactions(id: MaybeRef<string>) {
        return useQuery<ListOfAccountTransactions, FetchError>({
            queryKey: ['account', 'get', toValue(id), 'transactions'],
            queryFn: () => api.getAccTransactions(toValue(id)),
            enabled: () => !!toValue(id),
        })
    }


    function fetchPageTransactions() {
        return useQuery<TransactionPageResponse, FetchError>({
            queryKey: ['transactions', 'page'],
            queryFn: () => api.getTransactions(),
        })
    }




    function deleteTransaction() {
        return useMutation<
            TransactionCreateUpdateResponse,
            FetchError,
            { transactionId: string; }
        >({
            mutationKey: ['delete', 'transaction'],
            mutationFn: (vars) => api.deleteTransaction(vars.transactionId)
        })
    }


    function fetchTransaction(transactionId: MaybeRef<string>) {
        return useQuery<TransactionInformation, FetchError>({
            queryKey: ['transactions', 'transaction', transactionId],
            queryFn: () => api.getTransaction(toValue(transactionId)),
            enabled: () => !!toValue(transactionId),
        })
    }

    function updateTransaction() {
        return useMutation<
            TransactionCreateUpdateResponse,
            FetchError,
            { req: TransactionUpdate; transactionId: string }
        >({
            mutationKey: ['update', 'transaction'],
            mutationFn: (vars) => api.updateTrans(vars.req, vars.transactionId),
        })
    }


  return {
    fetchAccountTransactions,
    createTransaction,
    deleteTransaction,
    fetchPageTransactions,
    fetchTransaction,
    updateTransaction,
}
}