export interface CreateOrgDto {
    name: string;
    description?: string;
    industry?: string;
    companySize?: CompanySize;
}

export enum CompanySize {
    SIZE_1_10 = 'SIZE_1_10',
    SIZE_10_50 = 'SIZE_10_50',
    SIZE_50_200 = 'SIZE_50_200',
    SIZE_200_PLUS = 'SIZE_200_PLUS',
}