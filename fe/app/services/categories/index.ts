import type { CategoryCreationRequest, CategoryDeletionSuccess, CategoryInformation, FetchAllCategoriesResponse } from "./types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { FetchError } from "ofetch";



export function categoriesManagementApi() {

    const { $customFetch } = useNuxtApp()

    const api = {
        getCategories: () => $customFetch<FetchAllCategoriesResponse>(`/categories/all`, {
            method: 'GET',
            credentials: 'omit'
        }),
        createCategory: (req: CategoryCreationRequest) => $customFetch<CategoryInformation>(`/categories/create`, {
            method: 'POST',
            body: req,
            credentials: 'omit'
        }),
        deleteCategory: (categoryId: string) => $customFetch<CategoryDeletionSuccess>(`/categories/category/${categoryId}/delete`, {
            method: 'DELETE',
            credentials: 'omit'
        })
    }

    function fetchCategories() {
        return useQuery<FetchAllCategoriesResponse, FetchError>({
            queryKey: ['categories', 'all'],
            queryFn: () => api.getCategories(),
        })
    }

    function createCategory() {
        return useMutation<
            CategoryInformation,
            FetchError,
            { req: CategoryCreationRequest }
        >({
            mutationKey: ['create', 'category'],
            mutationFn: (vars) => api.createCategory(vars.req)
        })
    }


    function deleteCategory() {
        return useMutation<
            CategoryDeletionSuccess,
            FetchError,
            { categoryId: string }
        >({
            mutationKey: ['delete', 'category'],
            mutationFn: (vars) => api.deleteCategory(vars.categoryId)
        })
    }

    return {
        fetchCategories,
        createCategory,
        deleteCategory
    }
}