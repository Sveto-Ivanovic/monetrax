import { useMutation, useQuery } from "@tanstack/vue-query";
import type {
    CommonErrorResponse
} from "../usermanagement/types";
import type { AnalyticsRequest, AnalyticsResponse, FetchedDashboardAnalyticsData } from "./types";
import { FetchError } from "ofetch";


export function analyticsManagementApi() {

    const { $customFetch } = useNuxtApp()

    const api = {
        dashboard: () => $customFetch<FetchedDashboardAnalyticsData>("/analytics/fetch/dashboard", {
            method: 'GET',
            credentials: 'omit'
        }),
        analytics: (req: AnalyticsRequest) => $customFetch<AnalyticsResponse>("/analytics/fetch", {
            method: 'POST',
            credentials: 'omit',
            body: req
        })
    }


    function fetchDashboardAnalytics() {
        return useQuery<FetchedDashboardAnalyticsData, FetchError>({
            queryKey: ['dashboard', 'analytics'],
            queryFn: () => api.dashboard()
        });
    }

function fetchAnalytics(
    accountId: MaybeRefOrGetter<string | undefined>,
    req: MaybeRefOrGetter<AnalyticsRequest>
) {
    return useQuery<AnalyticsResponse, FetchError>({
        queryKey: computed(() => ['account', toValue(accountId), 'get', 'analytics', toValue(req)]),
        queryFn: () => api.analytics(toValue(req)),
        enabled: computed(() => !!toValue(accountId)),
        staleTime: 60_000,
    });
}

    return {
        api,
        fetchDashboardAnalytics,
        fetchAnalytics
    }

}