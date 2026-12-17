
import { SprintReportResponseDTO } from "../../dtos/sprint/responseDTOs/SprintReportResponseDTO";

export interface IGetSprintReportUseCase {
    execute(
        projectId: string,
        sprintId: string,
        userId: string
    ): Promise<SprintReportResponseDTO>;
}
