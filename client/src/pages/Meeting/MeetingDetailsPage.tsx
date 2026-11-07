import { useParams } from "react-router-dom";
import { useGetMeetingById } from "../../hooks/Meeting/meetingHooks";

const MeetingDetailsPage = () => {
    const { meetingId } = useParams<{ meetingId: string }>();

    const {
        data: meeting,
        isLoading,
        isError,
    } = useGetMeetingById(meetingId ?? "");

    if (isLoading) {
        return <div>Loading meeting details...</div>;
    }

    if (isError || !meeting) {
        return <div>Failed to load meeting details.</div>;
    }

    return (
        <div>
            <h1>{meeting.title}</h1>

            <p>Date: {meeting.meetingDate}</p>
            <p>Time: {meeting.meetingTime}</p>
            <p>Agenda: {meeting.agenda}</p>
            <p>Status: {meeting.status}</p>

            {meeting.meetingLink && (
                <a
                    href={meeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Join Meeting
                </a>
            )}
        </div>
    );
};

export default MeetingDetailsPage;