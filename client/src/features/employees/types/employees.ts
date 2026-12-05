export interface Employee {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    department: string | null;
    jobTitle: string | null;
    phoneNumber: string | null;
    createdAtUtc: string;
    isActive: boolean;
}

export interface CreateEmployeeRequest {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    department: string | null;
    jobTitle: string | null;
    phoneNumber: string | null;
}