
import { useState } from "react";
import {
    MessageCircle,
    Pencil,
    Trash2,
    X,
    Check,
} from "lucide-react";
import toast from "react-hot-toast";

import {
    useCreateComment,
    useDeleteComment,
    useGetCommentsByTask,
    useUpdateComment,
} from "../../hooks/Task/TaskHook";
import { isAxiosError } from "axios";

interface TaskCommentsProps {
    projectId: string;
    taskId: string;
    currentUserId: string;
    members: {
        userId: string;
        firstName: string;
        lastName: string;
    }[];
}

const TaskComments = ({
    projectId,
    taskId,
    currentUserId,
    members,
}: TaskCommentsProps) => {
    const [content, setContent] = useState("");

    const [editingCommentId, setEditingCommentId] =
        useState<string | null>(null);

    const [editContent, setEditContent] = useState("");

    const [deletingCommentId, setDeletingCommentId] =
    useState<string | null>(null);

    // Fetch comments
    const {
        data: comments,
        isLoading,
        isError,
    } = useGetCommentsByTask(projectId, taskId);

    // Comment mutations
    const createCommentMutation = useCreateComment(projectId, taskId);
    const updateCommentMutation = useUpdateComment(projectId, taskId);
    const deleteCommentMutation = useDeleteComment(projectId, taskId);

    // Get comment author's name
    const getMemberName = (userId: string) => {
        const member = members.find(
            (item) => item.userId === userId
        );

        return member
            ? `${member.firstName} ${member.lastName}`
            : "Unknown member";
    };

    // Create comment
    const handleCreateComment = () => {
        if (!content.trim()) {
            toast.error("Please enter a comment.");
            return;
        }

        createCommentMutation.mutate(
            { content: content.trim() },
            {
                onSuccess: () => {
                    setContent("");
                    toast.success("Comment added successfully.");
                },
              onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Failed to add comment.";

    toast.error(message);
},
            }
        );
    };

    // Enter edit mode
    const handleEditClick = (
        commentId: string,
        currentContent: string
    ) => {
        setEditingCommentId(commentId);
        setEditContent(currentContent);
    };

    // Update comment
    const handleUpdateComment = (commentId: string) => {
        if (!editContent.trim()) {
            toast.error("Comment cannot be empty.");
            return;
        }

        updateCommentMutation.mutate(
            {
                commentId,
                payload: {
                    content: editContent.trim(),
                },
            },
            {
                onSuccess: () => {
                    setEditingCommentId(null);
                    setEditContent("");
                    toast.success("Comment updated successfully.");
                },
               onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Failed to update comment.";

    toast.error(message);
},
            }
        );
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingCommentId(null);
        setEditContent("");
    };

    // Delete comment
   // Open delete confirmation modal
const handleDeleteComment = (commentId: string) => {
    setDeletingCommentId(commentId);
};

// Confirm delete
const confirmDeleteComment = () => {
    if (!deletingCommentId) return;

    deleteCommentMutation.mutate(deletingCommentId, {
        onSuccess: () => {
            setDeletingCommentId(null);
            toast.success("Comment deleted successfully.");
        },
        onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Failed to delete comment.";

    toast.error(message);
},
    });
};

// Cancel delete
const cancelDeleteComment = () => {
    setDeletingCommentId(null);
};
    return (
        <div className="mt-3 border-t border-gray-200 pt-3">

            {/* Comments heading */}
            <div className="mb-3 flex items-center gap-2">
                <MessageCircle size={16} className="text-slate-600" />

                <h4 className="text-sm font-semibold text-slate-700">
                    Comments ({comments?.length ?? 0})
                </h4>
            </div>

            {/* Create comment */}
            <div className="mb-3 flex gap-2">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write a comment..."
                    rows={2}
                    maxLength={2000}
                    className="flex-1 resize-none rounded-lg border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                    type="button"
                    onClick={handleCreateComment}
                    disabled={
                        createCommentMutation.isPending ||
                        !content.trim()
                    }
                    className="self-end rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {createCommentMutation.isPending
                        ? "Sending..."
                        : "Send"}
                </button>
            </div>

            {/* Loading */}
            {isLoading && (
                <p className="text-sm text-slate-500">
                    Loading comments...
                </p>
            )}

            {/* Error */}
            {isError && (
                <p className="text-sm text-red-500">
                    Failed to load comments.
                </p>
            )}

            {/* Empty comments */}
            {!isLoading &&
                !isError &&
                comments?.length === 0 && (
                    <p className="text-sm text-slate-500">
                        No comments yet.
                    </p>
                )}

            {/* Comments list */}
            <div className="space-y-3">
                {comments?.map((comment) => (
                    <div
                        key={comment._id}
                        className="rounded-lg bg-gray-50 p-3"
                    >
                        {/* Author and actions */}
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-800">
                                {getMemberName(comment.userId)}
                            </p>

                            {/* Only comment owner can edit/delete */}
                            {comment.userId === currentUserId && (
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleEditClick(
                                                comment._id,
                                                comment.content
                                            )
                                        }
                                        disabled={
                                            editingCommentId !== null &&
                                            editingCommentId !== comment._id
                                        }
                                        className="text-blue-600 hover:text-blue-800 disabled:opacity-40"
                                        title="Edit comment"
                                    >
                                        <Pencil size={15} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDeleteComment(comment._id)
                                        }
                                        disabled={deleteCommentMutation.isPending}
                                        className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                        title="Delete comment"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Edit mode */}
                        {editingCommentId === comment._id ? (
                            <div className="mt-2">
                                <textarea
                                    value={editContent}
                                    onChange={(e) =>
                                        setEditContent(e.target.value)
                                    }
                                    rows={2}
                                    maxLength={2000}
                                    className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                <div className="mt-2 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        className="text-gray-500 hover:text-gray-700"
                                        title="Cancel editing"
                                    >
                                        <X size={17} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleUpdateComment(comment._id)
                                        }
                                        disabled={
                                            updateCommentMutation.isPending ||
                                            !editContent.trim()
                                        }
                                        className="text-green-600 hover:text-green-800 disabled:opacity-50"
                                        title="Save changes"
                                    >
                                        <Check size={17} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-700">
                                {comment.content}
                            </p>
                        )}

                        {/* Comment date */}
                        <p className="mt-2 text-xs text-gray-400">
                            {new Date(
                                comment.createdAt
                            ).toLocaleString()}
                        </p>
                    </div>
                ))}
            </div>


            {/* Delete confirmation modal */}
{deletingCommentId && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                    <Trash2 size={20} className="text-red-600" />
                </div>

                <h3 className="text-lg font-semibold text-slate-800">
                    Delete Comment
                </h3>
            </div>

            <p className="mb-6 text-sm text-slate-600">
                Are you sure you want to delete this comment?
                This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={cancelDeleteComment}
                    disabled={deleteCommentMutation.isPending}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={confirmDeleteComment}
                    disabled={deleteCommentMutation.isPending}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {deleteCommentMutation.isPending
                        ? "Deleting..."
                        : "Delete"}
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
};

export default TaskComments;
