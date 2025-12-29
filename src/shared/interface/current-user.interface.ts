import { UserRole } from '../utils/enum';

export interface ICurrentUser {
  short_nik: string;
  role: UserRole;
  payroll_area_code: string;
  payroll_area_name: string;
}
