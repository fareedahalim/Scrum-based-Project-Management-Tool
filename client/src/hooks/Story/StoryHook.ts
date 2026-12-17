
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    archiveStory,
    createStory,
    getStoriesByEpic,
    getStoriesByProject,
    getStoryById,
    updateStory,
    type CreateStoryPayload,
    type GetStoriesFilters,
    type UpdateStoryPayload,
    updateStoryAcceptance,
    type StoryAcceptancePayload,
    updateAcceptanceCriterion,
    type UpdateAcceptanceCriterionPayload,
    type StoryPriority,
} from "../../services/Story/storyService";


export const useGetStoriesByProject = (
    projectId: string,
    filters: GetStoriesFilters = {},
) => {
    return useQuery({
        queryKey: ["stories", projectId, filters],
        queryFn: () => getStoriesByProject(projectId, filters),
        enabled: Boolean(projectId),

        // Keep the previous results visible while a new search loads.
        placeholderData: (previousData) => previousData,
    });
};


export const useGetStoriesByEpic = (
    projectId: string,
    epicId: string,
    includeArchived = false,
) => {
    return useQuery({
        queryKey: [
            "stories",
            projectId,
            "epic",
            epicId,
            includeArchived,
        ],
        queryFn: () =>
            getStoriesByEpic(projectId, epicId, includeArchived),
        enabled: Boolean(projectId && epicId),
    });
};

export const useGetStoryById = (
    storyId: string,
    enabled = true,
) => {
    return useQuery({
        queryKey: ["story", storyId],
        queryFn: () => getStoryById(storyId),
        enabled: Boolean(storyId && enabled),
    });
};

export const useCreateStory = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateStoryPayload) =>
            createStory(projectId, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

export const useUpdateStory = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            storyId,
            payload,
        }: {
            storyId: string;
            payload: UpdateStoryPayload;
        }) => updateStory(projectId, storyId, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

export const useArchiveStory = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (storyId: string) =>
            archiveStory(projectId, storyId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

export const useUpdateStoryAcceptance = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            storyId,
            payload,
        }: {
            storyId: string;
            payload: StoryAcceptancePayload;
        }) => updateStoryAcceptance(projectId, storyId, payload),

        onSuccess: async (updatedStory) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["stories", projectId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["story", updatedStory._id],
                }),
            ]);
        },
    });
};

export const useUpdateAcceptanceCriterion = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            storyId,
            criterionId,
            payload,
        }: {
            storyId: string;
            criterionId: string;
            payload: UpdateAcceptanceCriterionPayload;
        }) =>
            updateAcceptanceCriterion(
                projectId,
                storyId,
                criterionId,
                payload,
            ),

        onSuccess: async (_, variables) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["stories", projectId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["story", variables.storyId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ["stories", projectId, "epic"],
                }),
            ]);
        },
    });
};

// Get all Stories by Project (all pagination pages)
// export const useGetAllStoriesByProject = (projectId: string) => {
//     return useQuery({
//         queryKey: ["stories", projectId, "all-priorities"],
//         queryFn: async () => {
//             const firstPage = await getStoriesByProject(projectId, {
//                 page: 1,
//                 limit: 100,
//                 includeArchived: false,
//             });

//             const totalPages = firstPage.pagination.totalPages;

//             if (totalPages <= 1) {
//                 return firstPage.stories;
//             }

//             const remainingPages = await Promise.all(
//                 Array.from(
//                     { length: totalPages - 1 },
//                     (_, index) =>
//                         getStoriesByProject(projectId, {
//                             page: index + 2,
//                             limit: 100,
//                             includeArchived: false,
//                         }),
//                 ),
//             );

//             return [
//                 ...firstPage.stories,
//                 ...remainingPages.flatMap((page) => page.stories),
//             ];
//         },
//         enabled: Boolean(projectId),
//     });
// };
// Get all Stories by Project (all pagination pages)
export const useGetAllStoriesByProject = (
    projectId: string,
    priority?: StoryPriority,
    enabled = true,
) => {
    return useQuery({
        queryKey: [
            "stories",
            projectId,
            "all-priorities",
            priority ?? "ALL",
        ],

        queryFn: async () => {
            const firstPage = await getStoriesByProject(projectId, {
                page: 1,
                limit: 100,
                includeArchived: false,
                priority,
            });

            const totalPages = firstPage.pagination.totalPages;

            if (totalPages <= 1) {
                return firstPage.stories;
            }

            const remainingPages = await Promise.all(
                Array.from(
                    { length: totalPages - 1 },
                    (_, index) =>
                        getStoriesByProject(projectId, {
                            page: index + 2,
                            limit: 100,
                            includeArchived: false,
                            priority,
                        }),
                ),
            );

            return [
                ...firstPage.stories,
                ...remainingPages.flatMap(
                    (page) => page.stories,
                ),
            ];
        },

        enabled: Boolean(projectId) && enabled,
    });
};