export interface Employee {
  id: string;
  email: string;
  name: string;
  role: string;
  roleDescription: string;
  employmentType: string;
  salary: number;
  hireDate: string;
  terminationDate: string | null;
  phoneNumber: string;
  avatarUrl: string;
  updatedAt: string;
  createdAt: string;
}

export type EmployeeList = Employee[];