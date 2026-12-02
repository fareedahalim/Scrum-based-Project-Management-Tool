
interface CancelSprintPlanningMeetingModalProps {
    isOpen: boolean;
    meetingTitle: string;
    isCancelling: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const CancelSprintPlanningMeetingModal = ({
    isOpen,
    meetingTitle,
    isCancelling,
    onClose,
    onConfirm,
}: CancelSprintPlanningMeetingModalProps) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-meeting-title"
                className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            >
                <h2
                    id="cancel-meeting-title"
                    className="text-lg font-semibold text-gray-900"
                >
                    Cancel Sprint Planning Meeting
                </h2>

                <p className="mt-3 text-sm text-gray-600">
                    Are you sure you want to cancel{" "}
                    <span className="font-semibold text-gray-900">
                        {meetingTitle}
                    </span>
                    ? The meeting will be marked as cancelled, and participants
                    will no longer be able to treat it as a scheduled meeting.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isCancelling}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Keep Meeting
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isCancelling}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isCancelling
                            ? "Cancelling..."
                            : "Yes, Cancel Meeting"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CancelSprintPlanningMeetingModal;
