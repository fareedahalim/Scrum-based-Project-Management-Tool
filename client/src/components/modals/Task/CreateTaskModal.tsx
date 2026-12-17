
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

import type { Story } from "../../../services/Story/storyService";
import { useGetProjectMembers } from "../../../hooks/Project/ProjectMemberHook";
import { useAssignTask, useCreateTask } from "../../../hooks/Task/TaskHook";

import type {
    CreateTaskPayload,
    TaskPriority,
} from "../../../services/Task/taskService";
import { isAxiosError } from "axios";

interface CreateTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    story: Story;
}

interface FormErrors {
    title: string;
    description: string;
    estimatedHours: string;
    developerId: string;
}

const CreateTaskModal = ({
    isOpen,
    onClose,
    projectId,
    story,
}: CreateTaskModalProps) => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
    const [estimatedHours, setEstimatedHours] = useState("");
    const [developerId, setDeveloperId] = useState("");

    const [errors, setErrors] = useState<FormErrors>({
        title: "",
        description: "",
        estimatedHours: "",
        developerId: "",
    });

    const { data: projectMembers, isLoading: isMembersLoading } =
        useGetProjectMembers(projectId);

    const createTaskMutation = useCreateTask(projectId, story._id);
    const assignTaskMutation = useAssignTask(projectId, story._id);

    if (!isOpen) return null;

    const developers =
        projectMembers?.members.filter(
            (member) =>
                member.scrumRole === "DEVELOPER" &&
                member.status === "ACTIVE"
        ) ?? [];

    const isSubmitting =
        createTaskMutation.isPending ||
        assignTaskMutation.isPending;

    const resetForm = () => {
        setTitle("");
        setDescription("");
        setPriority("MEDIUM");
        setEstimatedHours("");
        setDeveloperId("");

        setErrors({
            title: "",
            description: "",
            estimatedHours: "",
            developerId: "",
        });
    };

    const handleClose = () => {
        if (isSubmitting) return;

        resetForm();
        onClose();
    };

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {
            title: "",
            description: "",
            estimatedHours: "",
            developerId: "",
        };

        // Validate title
        const trimmedTitle = title.trim();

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
        const trimmedDescription = description.trim();

        if (!trimmedDescription) {
            newErrors.description = "Task description is required.";
        } else if (trimmedDescription.length < 10) {
            newErrors.description =
                "Description must contain at least 10 characters.";
        } else if (trimmedDescription.length > 1000) {
            newErrors.description =
                "Description cannot exceed 1000 characters.";
        }

        // Validate estimated hours (optional field)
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

        // Validate developer
        if (!developerId) {
            newErrors.developerId = "Please select a developer.";
        } else if (
            !developers.some(
                (developer) => developer.userId === developerId
            )
        ) {
            newErrors.developerId =
                "Please select an active project developer.";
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
            const payload: CreateTaskPayload = {
                storyId: story._id,
                title: title.trim(),
                description: description.trim(),
                priority,
                estimatedHours:
                    estimatedHours.trim() !== ""
                        ? Number(estimatedHours)
                        : null,
            };

            // First create the task.
            const createdTask =
                await createTaskMutation.mutateAsync(payload);

            // Then assign the created task to the selected developer.
            await assignTaskMutation.mutateAsync({
                taskId: createdTask._id,
                developerId,
            });

            toast.success(
                "Task created and assigned successfully."
            );

            resetForm();
            onClose();
       } catch (error) {
    console.error(
        "Task creation or assignment failed:",
        error
    );

    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : error instanceof Error
                ? error.message
                : "Failed to create and assign task.";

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
                            Create Task
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {story.key} - {story.title}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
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
                    {/* Task Title */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Task Title
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) => {
                                setTitle(event.target.value);
                                setErrors((prev) => ({
                                    ...prev,
                                    title: "",
                                }));
                            }}
                            maxLength={150}
                            placeholder="e.g. Create login form"
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
                                errors.title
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
                            onChange={(event) => {
                                setDescription(event.target.value);
                                setErrors((prev) => ({
                                    ...prev,
                                    description: "",
                                }));
                            }}
                            rows={3}
                            placeholder="Describe the work to be completed..."
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
                                errors.description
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
                                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
                                    errors.estimatedHours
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

                    {/* Assign Developer */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Assign Developer
                        </label>

                        <select
                            value={developerId}
                            onChange={(event) => {
                                setDeveloperId(event.target.value);
                                setErrors((prev) => ({
                                    ...prev,
                                    developerId: "",
                                }));
                            }}
                            disabled={isMembersLoading}
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 disabled:bg-gray-100 ${
                                errors.developerId
                                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                                    : "border-gray-300 focus:border-indigo-500"
                            }`}
                        >
                            <option value="">
                                {isMembersLoading
                                    ? "Loading developers..."
                                    : "Select a developer"}
                            </option>

                            {developers.map((developer) => (
                                <option
                                    key={developer.userId}
                                    value={developer.userId}
                                >
                                    {developer.firstName}{" "}
                                    {developer.lastName} (
                                    {developer.email})
                                </option>
                            ))}
                        </select>

                        {errors.developerId && (
                            <p className="mt-1 text-sm text-red-500">
                                {errors.developerId}
                            </p>
                        )}

                        {!isMembersLoading &&
                            developers.length === 0 && (
                                <p className="mt-1 text-xs text-red-500">
                                    No active developers are available in this project.
                                </p>
                            )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                isMembersLoading ||
                                developers.length === 0
                            }
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Creating..."
                                : "Create & Assign Task"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTaskModal;
