
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import type { Task, TaskPriority } from "../../../services/Task/taskService";
import { useUpdateTask } from "../../../hooks/Task/TaskHook";
import { isAxiosError } from "axios";

interface EditTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    storyId: string;
    task: Task;
}

interface FormErrors {
    title: string;
    description: string;
    estimatedHours: string;
}

const EditTaskModal = ({
    isOpen,
    onClose,
    projectId,
    storyId,
    task,
}: EditTaskModalProps) => {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description);
    const [priority, setPriority] = useState<TaskPriority>(task.priority);
    const [estimatedHours, setEstimatedHours] = useState(
        task.estimatedHours !== null
            ? String(task.estimatedHours)
            : ""
    );

    const [errors, setErrors] = useState<FormErrors>({
        title: "",
        description: "",
        estimatedHours: "",
    });

    const updateTaskMutation = useUpdateTask(projectId, storyId);

    if (!isOpen) return null;

    const isSubmitting = updateTaskMutation.isPending;

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {
            title: "",
            description: "",
            estimatedHours: "",
        };

        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        // Validate title
        if (!trimmedTitle) {
            newErrors.title = "Task title is required.";
        } else if (trimmedTitle.length < 3) {
            newErrors.title =
                "Task title must contain at least 3 characters.";
        } else if (trimmedTitle.length > 150) {
            newErrors.title =
                "Task title cannot exceed 150 characters.";
        }

        // Validate description
        if (!trimmedDescription) {
            newErrors.description =
                "Task description is required.";
        } else if (trimmedDescription.length < 10) {
            newErrors.description =
                "Description must contain at least 10 characters.";
        } else if (trimmedDescription.length > 1000) {
            newErrors.description =
                "Description cannot exceed 1000 characters.";
        }

        // Validate estimated hours
        if (estimatedHours.trim() !== "") {
            const hours = Number(estimatedHours);

            if (!Number.isFinite(hours) || hours < 0) {
                newErrors.estimatedHours =
                    "Estimated hours cannot be negative.";
            } else if (hours > 1000) {
                newErrors.estimatedHours =
                    "Estimated hours cannot exceed 1000.";
            } else if (!Number.isInteger(hours * 2)) {
                newErrors.estimatedHours =
                    "Estimated hours must be in increments of 0.5.";
            }
        }

        setErrors(newErrors);

        return !Object.values(newErrors).some(
            (error) => error !== ""
        );
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            await updateTaskMutation.mutateAsync({
                taskId: task._id,
                payload: {
                    title: title.trim(),
                    description: description.trim(),
                    priority,
                    estimatedHours:
                        estimatedHours.trim() !== ""
                            ? Number(estimatedHours)
                            : null,
                },
            });

            toast.success("Task updated successfully.");
            onClose();
        } catch (error) {
            console.error("Task update failed:", error);

            const message =
                isAxiosError(error) &&
                    typeof error.response?.data?.message === "string"
                    ? error.response.data.message
                    : error instanceof Error
                        ? error.message
                        : "Failed to update task.";

            toast.error(message);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Edit Task
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Update task details
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 p-5"
                >
                    {/* Title */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Task Title
                        </label>

                        <input
                            type="text"
                            value={title}
                            maxLength={150}
                            onChange={(event) => {
                                setTitle(event.target.value);
                                setErrors((prev) => ({
                                    ...prev,
                                    title: "",
                                }));
                            }}
                            placeholder="Enter task title"
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${errors.title
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                                    : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-100"
                                }`}
                        />

                        {errors.title && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Description
                        </label>

                        <textarea
                            value={description}
                            rows={4}
                            onChange={(event) => {
                                setDescription(event.target.value);
                                setErrors((prev) => ({
                                    ...prev,
                                    description: "",
                                }));
                            }}
                            placeholder="Describe the task..."
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${errors.description
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                                    : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-100"
                                }`}
                        />

                        {errors.description && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.description}
                            </p>
                        )}
                    </div>

                    {/* Priority and Estimated Hours */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {/* Priority */}
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Priority
                            </label>

                            <select
                                value={priority}
                                onChange={(event) =>
                                    setPriority(
                                        event.target.value as TaskPriority
                                    )
                                }
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>

                        {/* Estimated Hours */}
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Estimated Hours
                            </label>

                            <input
                                type="number"
                                min="0"
                                max="1000"
                                step="0.5"
                                value={estimatedHours}
                                onChange={(event) => {
                                    setEstimatedHours(event.target.value);
                                    setErrors((prev) => ({
                                        ...prev,
                                        estimatedHours: "",
                                    }));
                                }}
                                placeholder="e.g. 5"
                                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${errors.estimatedHours
                                        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                                        : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-100"
                                    }`}
                            />

                            {errors.estimatedHours && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.estimatedHours}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Saving..."
                                : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditTaskModal;
