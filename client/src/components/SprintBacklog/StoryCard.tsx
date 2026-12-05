
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import type {
    Story,
    StoryPriority,
    StoryStatus,
} from "../../services/Story/storyService";

interface StoryCardProps {
    story: Story;
    canDrag: boolean;
    source: "product" | "sprint";
}

const priorityClasses: Record<StoryPriority, string> = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

const statusClasses: Record<StoryStatus, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    READY: "bg-emerald-100 text-emerald-700",
};

export default function StoryCard({
    story,
    canDrag,
    source,
}: StoryCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: story._id,
        disabled: !canDrag,
        data: {
            story,
            source,
        },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="rounded-lg border border-slate-200 bg-white p-3 transition hover:border-slate-300 hover:shadow-sm"
        >
            <div className="flex items-start gap-2">
                <button
                    type="button"
                    disabled={!canDrag}
                    {...attributes}
                    {...listeners}
                    aria-label={`Drag story ${story.key}`}
                    className="mt-1 cursor-grab text-slate-400 hover:text-slate-700 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <GripVertical size={18} />
                </button>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                            {story.key}
                        </span>

                        <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[story.status]}`}
                        >
                            {story.status}
                        </span>

                        <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityClasses[story.priority]}`}
                        >
                            {story.priority}
                        </span>
                    </div>

                    <h3 className="mt-2 font-medium text-slate-900">
                        {story.title}
                    </h3>

                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {story.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                            {story.storyPoints ?? "Not estimated"}{" "}
                            {story.storyPoints === 1
                                ? "point"
                                : typeof story.storyPoints === "number"
                                    ? "points"
                                    : ""}
                        </span>

                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                            {story.acceptanceCriteria.length} acceptance{" "}
                            {story.acceptanceCriteria.length === 1
                                ? "criterion"
                                : "criteria"}
                        </span>

                        {story.labels.map((label) => (
                            <span
                                key={label}
                                className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600"
                            >
                                {label}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
