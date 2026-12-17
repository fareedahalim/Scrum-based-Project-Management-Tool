
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-hot-toast";
import {
    CalendarDays,
    Clock3,
    ClipboardList,
    Video,
    BookOpen,
    X,
    CheckCircle2,
    Link as LinkIcon,
} from "lucide-react";

import {
    useCreateSprintPlanningMeeting,
    useUpdateSprintPlanningMeeting,
} from "../../../hooks/Meeting/meetingHooks";
// import {
//     createSprintPlanningMeetingSchema,
//     editSprintPlanningMeetingSchema,
// } from "../../validation/meeting/createSprintPlanningMeetingSchema";

import type { SprintPlanningMeeting } from "../../../services/Meeting/meetingService";
import type { Epic } from "../../../services/Epic/epicService";
import type { Story } from "../../../services/Story/storyService";
import { createSprintPlanningMeetingSchema, editSprintPlanningMeetingSchema } from "../../../lib/validations/createSprintPlanningMeeting.schema";

// import { createSprintPlanningMeetingSchema } from "../../../lib/validations/createSprintPlanningMeeting.schema";

interface ScheduleSprintPlanningModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    readyStories: Story[];
    epics: Epic[];
    meetingToEdit?: SprintPlanningMeeting | null;
}

type MeetingFormErrors = Partial<
    Record<
        | "title"
        | "meetingDate"
        | "meetingTime"
        | "agenda"
        | "meetingLink"
        | "selectedStoryIds",
        string
    >
>;

const convertTo12HourTime = (time: string) => {
    const match = time.trim().match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i
    );

    if (!match) {
        return {
            hour: "",
            minute: "00",
            period: "AM",
            backendTime: "",
        };
    }

    let hour = Number(match[1]);
    const minute = match[2];
    const existingPeriod = match[3]?.toUpperCase();

    if (existingPeriod) {
        if (existingPeriod === "PM" && hour !== 12) {
            hour += 12;
        } else if (existingPeriod === "AM" && hour === 12) {
            hour = 0;
        }
    }

    const period = hour >= 12 ? "PM" : "AM";

    return {
        hour: String(hour % 12 || 12).padStart(2, "0"),
        minute,
        period,
        backendTime: `${String(hour).padStart(2, "0")}:${minute}`,
    };
};

const ScheduleSprintPlanningModal = ({
    isOpen,
    onClose,
    projectId,
    readyStories,
    epics,
    meetingToEdit = null,
}: ScheduleSprintPlanningModalProps) => {
    const [selectedStoryIds, setSelectedStoryIds] = useState<string[]>([]);
    const [title, setTitle] = useState("Sprint Planning Meeting");
    const [meetingDate, setMeetingDate] = useState("");
    const [meetingHour, setMeetingHour] = useState("");
    const [meetingMinute, setMeetingMinute] = useState("00");
    const [meetingPeriod, setMeetingPeriod] = useState("AM");
    const [meetingTime, setMeetingTime] = useState("");
    const [agenda, setAgenda] = useState("");
    const [meetingLink, setMeetingLink] = useState("");
    const [errors, setErrors] = useState<MeetingFormErrors>({});

    const createMeetingMutation =
        useCreateSprintPlanningMeeting(projectId);

    const updateMeetingMutation =
        useUpdateSprintPlanningMeeting(projectId);

    const isSubmitting =
        createMeetingMutation.isPending ||
        updateMeetingMutation.isPending;

    const resetForm = () => {
        setSelectedStoryIds([]);
        setTitle("Sprint Planning Meeting");
        setMeetingDate("");
        setMeetingHour("");
        setMeetingMinute("00");
        setMeetingPeriod("AM");
        setMeetingTime("");
        setAgenda("");
        setMeetingLink("");
        setErrors({});
    };

    useEffect(() => {
        if (!isOpen) return;

        if (meetingToEdit) {
            const time = convertTo12HourTime(
                meetingToEdit.meetingTime
            );

            setTitle(meetingToEdit.title);
            setMeetingDate(
                meetingToEdit.meetingDate.slice(0, 10)
            );
            setMeetingHour(time.hour);
            setMeetingMinute(time.minute);
            setMeetingPeriod(time.period);
            setMeetingTime(time.backendTime);
            setAgenda(meetingToEdit.agenda);
            setMeetingLink(meetingToEdit.meetingLink ?? "");
            setSelectedStoryIds(meetingToEdit.selectedStoryIds);
            setErrors({});
        } else {
            resetForm();
        }
    }, [isOpen, meetingToEdit]);

    const clearFieldError = (field: keyof MeetingFormErrors) => {
        setErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));
    };
console.log("Browser timezone:", Intl.DateTimeFormat().resolvedOptions().timeZone);

console.log("Local date:", new Date().toString());

console.log("UTC date:", new Date().toISOString());

console.log("Timezone offset:", new Date().getTimezoneOffset());
    const updateMeetingTime = (
        hour: string,
        minute: string,
        period: string
    ) => {
        if (!hour) {
            setMeetingTime("");
            return;
        }

        let convertedHour = Number(hour);

        if (period === "AM" && convertedHour === 12) {
            convertedHour = 0;
        } else if (period === "PM" && convertedHour !== 12) {
            convertedHour += 12;
        }

        const formattedHour = String(convertedHour).padStart(2, "0");

        setMeetingTime(`${formattedHour}:${minute}`);
        clearFieldError("meetingTime");
    };

    const handleHourChange = (value: string) => {
        setMeetingHour(value);
        updateMeetingTime(value, meetingMinute, meetingPeriod);
    };

    const handleMinuteChange = (value: string) => {
        setMeetingMinute(value);
        updateMeetingTime(meetingHour, value, meetingPeriod);
    };

    const handlePeriodChange = (value: string) => {
        setMeetingPeriod(value);
        updateMeetingTime(meetingHour, meetingMinute, value);
    };

    const handleClose = () => {
        if (isSubmitting) return;

        resetForm();
        onClose();
    };

    
const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = {
        title,
        meetingDate,
        meetingTime,
        agenda,
        meetingLink,
        selectedStoryIds,
    };

    const validationSchema = meetingToEdit
        ? editSprintPlanningMeetingSchema(
            meetingToEdit.meetingDate.slice(0, 10)
        )
        : createSprintPlanningMeetingSchema;

    const validationResult = validationSchema.safeParse(formData);

    if (!validationResult.success) {
        const fieldErrors: MeetingFormErrors = {};

        validationResult.error.issues.forEach((issue) => {
            const field = issue.path[0] as keyof MeetingFormErrors;

            if (!fieldErrors[field]) {
                fieldErrors[field] = issue.message;
            }
        });

        setErrors(fieldErrors);
        return;
    }

    setErrors({});

    const payload = {
        title: validationResult.data.title,
        meetingDate: validationResult.data.meetingDate,
        meetingTime: validationResult.data.meetingTime,
        agenda: validationResult.data.agenda,
        meetingLink: validationResult.data.meetingLink || undefined,
        selectedStoryIds: validationResult.data.selectedStoryIds,
    };

    if (meetingToEdit) {
        updateMeetingMutation.mutate(
            {
                meetingId: meetingToEdit.id,
                payload,
            },
            {
                onSuccess: () => {
                    toast.success(
                        "Sprint Planning meeting updated successfully!"
                    );
                    resetForm();
                    onClose();
                },
                onError: (error) => {
    console.error("Update meeting error:", error);

    toast.error(
        "Failed to update Sprint Planning meeting. Check console for details."
    );
},
            }
        );
    } else {
        createMeetingMutation.mutate(payload, {
            onSuccess: () => {
                toast.success(
                    "Sprint Planning meeting scheduled successfully!"
                );
                resetForm();
                onClose();
            },
            onError: () => {
                toast.error(
                    "Failed to schedule Sprint Planning meeting."
                );
            },
        });
    }
};


    if (!isOpen) return null;

    const today = new Date();

    const minimumDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

    const labelClass =
        "mb-2 block text-sm font-semibold text-slate-700";

    const selectClass =
        "w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
            <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                {/* Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 px-6 py-6 sm:px-8">
                    <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
                    <div className="absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-white/10" />

                    <div className="relative flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="rounded-xl bg-white/15 p-3 text-white shadow-inner">
                                <CalendarDays size={25} />
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-white sm:text-2xl">
                                    {meetingToEdit
                                        ? "Edit Sprint Planning Meeting"
                                        : "Schedule Sprint Planning"}
                                </h2>

                                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-indigo-100">
                                    {meetingToEdit
                                        ? "Update the meeting details and selected stories."
                                        : "Organize your team meeting and finalize the stories for your upcoming sprint."}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            aria-label="Close modal"
                            className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                        >
                            <X size={21} />
                        </button>
                    </div>

                    <div className="relative mt-5 flex items-center gap-2 text-xs font-medium text-indigo-100">
                        <span className="rounded-full bg-white/15 px-3 py-1.5">
                            Sprint Planning
                        </span>
                        <span className="h-1 w-1 rounded-full bg-indigo-200" />
                        <span>
                            {meetingToEdit ? "Edit Meeting" : "Meeting Setup"}
                        </span>
                    </div>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6 sm:px-8">

                        {/* Story Selection */}
                        <section>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                                        <BookOpen size={18} />
                                    </div>

                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Select READY Stories
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            Choose stories to discuss in the meeting
                                        </p>
                                    </div>
                                </div>

                                <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                                    {selectedStoryIds.length} selected
                                </span>
                            </div>

                            {readyStories.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                                    <BookOpen
                                        size={25}
                                        className="mx-auto mb-2 text-slate-400"
                                    />
                                    <p className="text-sm font-medium text-slate-600">
                                        No READY stories available
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Stories marked as READY will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2">
                                    {readyStories.map((story) => {
                                        const epic = epics.find(
                                            (item) => item._id === story.epicId
                                        );

                                        const isSelected =
                                            selectedStoryIds.includes(story._id);

                                        return (
                                            <label
                                                key={story._id}
                                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${isSelected
                                                    ? "border-indigo-300 bg-indigo-50/70"
                                                    : "border-transparent bg-white hover:border-slate-200 hover:bg-slate-50"
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        setSelectedStoryIds(
                                                            (previous) =>
                                                                e.target.checked
                                                                    ? [...previous, story._id]
                                                                    : previous.filter(
                                                                        (id) => id !== story._id
                                                                    )
                                                        );

                                                        clearFieldError("selectedStoryIds");
                                                    }}
                                                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {story.key} - {story.title}
                                                        </p>

                                                        {isSelected && (
                                                            <CheckCircle2
                                                                size={15}
                                                                className="text-indigo-600"
                                                            />
                                                        )}
                                                    </div>

                                                    <p className="mt-1.5 text-xs text-slate-500">
                                                        Epic: {epic?.name ?? "Unknown Epic"}
                                                        {" · "}
                                                        Points: {story.storyPoints ?? "Not assigned"}
                                                    </p>

                                                    <span className="mt-2 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                                                        {story.priority}
                                                    </span>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}

                            {errors.selectedStoryIds && (
                                <p className="mt-2 text-xs font-medium text-red-600">
                                    {errors.selectedStoryIds}
                                </p>
                            )}
                        </section>

                        <div className="border-t border-slate-100" />

                        {/* Meeting Details */}
                        <section>
                            <div className="mb-5 flex items-center gap-2.5">
                                <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                                    <ClipboardList size={18} />
                                </div>

                                <div>
                                    <h3 className="text-base font-bold text-slate-900">
                                        Meeting Details
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Add the date, time and meeting information
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-5">

                                {/* Title */}
                                <div>
                                    <label className={labelClass}>
                                        Meeting Title <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => {
                                            setTitle(e.target.value);
                                            clearFieldError("title");
                                        }}
                                        className={inputClass}
                                        placeholder="Enter meeting title"
                                    />

                                    {errors.title && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                {/* Date */}
                                <div>
                                    <label className={labelClass}>
                                        <span className="inline-flex items-center gap-2">
                                            <CalendarDays size={15} className="text-indigo-500" />
                                            Meeting Date <span className="text-red-500">*</span>
                                        </span>
                                    </label>

                                    <input
                                        type="date"
                                        value={meetingDate}
                                        min={
                                            meetingToEdit &&
                                                meetingDate === meetingToEdit.meetingDate.slice(0, 10)
                                                ? undefined
                                                : minimumDate
                                        }
                                        onChange={(e) => {
                                            setMeetingDate(e.target.value);
                                            clearFieldError("meetingDate");
                                        }}
                                        className={inputClass}
                                    />

                                    {errors.meetingDate && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600">
                                            {errors.meetingDate}
                                        </p>
                                    )}
                                </div>

                                {/* Time */}
                                <div>
                                    <label className={labelClass}>
                                        <span className="inline-flex items-center gap-2">
                                            <Clock3 size={15} className="text-indigo-500" />
                                            Meeting Time <span className="text-red-500">*</span>
                                        </span>
                                    </label>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-500">
                                                Hour
                                            </label>

                                            <select
                                                value={meetingHour}
                                                onChange={(e) => handleHourChange(e.target.value)}
                                                className={selectClass}
                                            >
                                                <option value="">Hour</option>
                                                {Array.from({ length: 12 }, (_, index) => {
                                                    const hour = String(index + 1).padStart(2, "0");

                                                    return (
                                                        <option key={hour} value={hour}>
                                                            {hour}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-500">
                                                Minute
                                            </label>

                                            <select
                                                value={meetingMinute}
                                                onChange={(e) => handleMinuteChange(e.target.value)}
                                                className={selectClass}
                                            >
                                                {Array.from({ length: 60 }, (_, index) => {
                                                    const minute = String(index).padStart(2, "0");

                                                    return (
                                                        <option key={minute} value={minute}>
                                                            {minute}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-slate-500">
                                                Period
                                            </label>

                                            <select
                                                value={meetingPeriod}
                                                onChange={(e) => handlePeriodChange(e.target.value)}
                                                className={`${selectClass} font-bold text-indigo-700`}
                                            >
                                                <option value="AM">AM</option>
                                                <option value="PM">PM</option>
                                            </select>
                                        </div>
                                    </div>

                                    <p className="mt-2 text-xs text-slate-400">
                                        Select your preferred hour, minute and AM/PM.
                                    </p>

                                    {meetingTime && (
                                        <p className="mt-2 text-xs font-medium text-indigo-600">
                                            Selected time: {meetingHour}:{meetingMinute} {meetingPeriod}
                                        </p>
                                    )}

                                    {errors.meetingTime && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600">
                                            {errors.meetingTime}
                                        </p>
                                    )}
                                </div>

                                {/* Agenda */}
                                <div>
                                    <label className={labelClass}>
                                        Meeting Agenda <span className="text-red-500">*</span>
                                    </label>

                                    <textarea
                                        value={agenda}
                                        onChange={(e) => {
                                            setAgenda(e.target.value);
                                            clearFieldError("agenda");
                                        }}
                                        rows={4}
                                        className={`${inputClass} resize-none`}
                                        placeholder="Describe the topics to discuss during the meeting..."
                                    />

                                    {errors.agenda && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600">
                                            {errors.agenda}
                                        </p>
                                    )}
                                </div>

                                {/* Meeting Link */}
                                <div>
                                    <label className={labelClass}>
                                        <span className="inline-flex items-center gap-2">
                                            <Video size={15} className="text-indigo-500" />
                                            Meeting Link
                                            <span className="text-xs font-normal text-slate-400">
                                                (Optional)
                                            </span>
                                        </span>
                                    </label>

                                    <div className="relative">
                                        <LinkIcon
                                            size={16}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="url"
                                            value={meetingLink}
                                            onChange={(e) => {
                                                setMeetingLink(e.target.value);
                                                clearFieldError("meetingLink");
                                            }}
                                            className={`${inputClass} pl-10`}
                                            placeholder="https://meet.google.com/..."
                                        />
                                    </div>

                                    {errors.meetingLink && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600">
                                            {errors.meetingLink}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/80 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p className="text-xs text-slate-500">
                            <span className="text-red-500">*</span> Required fields
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Close
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting
                                    ? meetingToEdit
                                        ? "Updating..."
                                        : "Scheduling..."
                                    : meetingToEdit
                                        ? "Update Meeting"
                                        : "Schedule Meeting"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScheduleSprintPlanningModal;
