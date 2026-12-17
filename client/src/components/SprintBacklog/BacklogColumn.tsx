
import { useDroppable } from "@dnd-kit/core";

import type { Story } from "../../services/Story/storyService";
import StoryCard from "./StoryCard";

interface BacklogColumnProps {
    id: "product-backlog" | "sprint-backlog";
    title: string;
    stories: Story[];
    source: "product" | "sprint";
    canDrag: boolean;
    projectId: string;
    canCreateTask: boolean;
}

export default function BacklogColumn({
    id,
    title,
    stories,
    source,
    canDrag,
    projectId,
    canCreateTask,
}: BacklogColumnProps) {
    const { setNodeRef, isOver } = useDroppable({
        id,
    });

    return (
        <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-slate-200 bg-slate-50">
            <div className="border-b border-slate-200 p-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800">
                        {title}
                    </h2>

                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
                        {stories.length}
                    </span>
                </div>
            </div>

            <div
                ref={setNodeRef}
                className={`flex min-h-64 flex-1 flex-col gap-3 p-4 transition-colors ${
                    isOver ? "bg-blue-50" : ""
                }`}
            >
                {stories.length > 0 ? (
                    stories.map((story) => (
                        <StoryCard
                            key={story._id}
                            story={story}
                            canDrag={canDrag}
                            source={source}
                            projectId={projectId}
                            canCreateTask={canCreateTask}
                        />
                    ))
                ) : (
                    <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
                        No stories available
                    </div>
                )}
            </div>
        </div>
    );
}
