import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-hot-toast";
import {
    CalendarDays,
    Target,
    Users,
    X,
    Flag,
} from "lucide-react";

import { useCreateSprint } from "../../../hooks/Sprint/sprintHooks";
import {
    createSprintSchema,
    type CreateSprintFormData,
} from "../../../lib/validations/createSprint.schema";
import { isAxiosError } from "axios";

interface CreateSprintModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
}

type SprintFormErrors = Partial<
    Record<keyof CreateSprintFormData, string>
>;

const CreateSprintModal = ({
    isOpen,
    onClose,
    projectId,
}: CreateSprintModalProps) => {
    const [name, setName] = useState("");
    const [goal, setGoal] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [capacity, setCapacity] = useState("");
    const [errors, setErrors] = useState<SprintFormErrors>({});

    const createSprintMutation = useCreateSprint(projectId);
    const isSubmitting = createSprintMutation.isPending;

    const resetForm = () => {
        setName("");
        setGoal("");
        setStartDate("");
        setEndDate("");
        setCapacity("");
        setErrors({});
    };

    const clearFieldError = (field: keyof SprintFormErrors) => {
        setErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));
    };

    const handleClose = () => {
        if (isSubmitting) return;

        resetForm();
        onClose();
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const validationResult = createSprintSchema.safeParse({
            name,
            goal,
            startDate,
            endDate,
            capacity: Number(capacity),
        });

        if (!validationResult.success) {
            const fieldErrors: SprintFormErrors = {};

            validationResult.error.issues.forEach((issue) => {
                const field = issue.path[0] as keyof SprintFormErrors;

                if (!fieldErrors[field]) {
                    fieldErrors[field] = issue.message;
                }
            });

            setErrors(fieldErrors);
            return;
        }

        setErrors({});

        createSprintMutation.mutate(validationResult.data, {
            onSuccess: () => {
                toast.success("Sprint created successfully!");
                resetForm();
                onClose();
            },
            onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Failed to create Sprint";

    toast.error(message);
},
        });
    };

    if (!isOpen) return null;

    const inputClass =
        "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    const labelClass =
        "mb-1.5 block text-sm font-medium text-gray-700";

    const errorClass =
        "mt-1.5 text-xs font-medium text-red-600";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-sprint-title"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-gray-200 px-6 py-5">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                            <Flag size={21} />
                        </div>

                        <div>
                            <h2
                                id="create-sprint-title"
                                className="text-lg font-semibold text-gray-900"
                            >
                                Create Sprint
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Set up your Sprint details and timeline.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">

                        {/* Sprint Name */}
                        <div>
                            <label className={labelClass}>
                                Sprint Name
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    clearFieldError("name");
                                }}
                                placeholder="e.g. Sprint 1"
                                className={inputClass}
                            />

                            {errors.name && (
                                <p className={errorClass}>
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Sprint Goal */}
                        <div>
                            <label className={labelClass}>
                                <span className="inline-flex items-center gap-2">
                                    <Target size={15} className="text-indigo-500" />
                                    Sprint Goal
                                    <span className="text-red-500">*</span>
                                </span>
                            </label>

                            <textarea
                                value={goal}
                                onChange={(e) => {
                                    setGoal(e.target.value);
                                    clearFieldError("goal");
                                }}
                                rows={3}
                                placeholder="What should the team achieve in this Sprint?"
                                className={`${inputClass} resize-none`}
                            />

                            {errors.goal && (
                                <p className={errorClass}>
                                    {errors.goal}
                                </p>
                            )}

                            <p className="mt-1.5 text-xs text-gray-400">
                                Describe the main outcome expected from this Sprint.
                            </p>
                        </div>

                        {/* Timeline */}
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <CalendarDays
                                    size={17}
                                    className="text-indigo-600"
                                />
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Sprint Timeline
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Start Date
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => {
                                            setStartDate(e.target.value);
                                            clearFieldError("startDate");
                                        }}
                                        className={inputClass}
                                    />

                                    {errors.startDate && (
                                        <p className={errorClass}>
                                            {errors.startDate}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        End Date
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>

                                    <input
                                        type="date"
                                        value={endDate}
                                        min={startDate || undefined}
                                        onChange={(e) => {
                                            setEndDate(e.target.value);
                                            clearFieldError("endDate");
                                        }}
                                        className={inputClass}
                                    />

                                    {errors.endDate && (
                                        <p className={errorClass}>
                                            {errors.endDate}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="mt-2 text-xs text-gray-400">
                                Sprint dates must fit within the Project timeline.
                            </p>
                        </div>

                        {/* Capacity */}
                        <div>
                            <div className="mb-3 flex items-center gap-2">
                                <Users
                                    size={17}
                                    className="text-indigo-600"
                                />
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Team Capacity
                                </h3>
                            </div>

                            <label className={labelClass}>
                                Capacity (Story Points)
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={capacity}
                                onChange={(e) => {
                                    setCapacity(e.target.value);
                                    clearFieldError("capacity");
                                }}
                                placeholder="e.g. 40"
                                className={inputClass}
                            />

                            {errors.capacity && (
                                <p className={errorClass}>
                                    {errors.capacity}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting ? "Creating..." : "Create Sprint"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateSprintModal;