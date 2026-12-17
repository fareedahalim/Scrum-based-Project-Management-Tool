import { IProjectEntity } from "../../../entities/Project/IProjectEntity";
import { ProjectStatus } from "../../../enums/ProjectStatus";

export interface IProjectRepository {
    createProject(project: IProjectEntity): Promise<IProjectEntity>;
    findByName(name: string): Promise<IProjectEntity | null>
    findById(projectId: string): Promise<IProjectEntity | null>;
    findByKey(key: string): Promise<IProjectEntity | null>;
    getAllProjects(): Promise<IProjectEntity[]>;
    getProjectsByTeam(teamId: string): Promise<IProjectEntity[]>;
    updateProject(projectId:string, data: Partial<IProjectEntity>): Promise<IProjectEntity | null>;
    archiveProject(projectId: string): Promise<IProjectEntity | null>;
    updateStatusIfCurrent(
    projectId: string,
    expectedStatus: ProjectStatus,
    newStatus: ProjectStatus
): Promise<IProjectEntity | null>;


}