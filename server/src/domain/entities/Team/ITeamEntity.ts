export interface ITeamEntity {
    _id?: string;
    name: string;
    description: string;
    lead: string | null;
    isDeleted: boolean;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}