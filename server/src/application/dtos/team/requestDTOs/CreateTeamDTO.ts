export interface CreateTeamDTO {
    name: string;
    description: string;
    lead?: string | null;
}