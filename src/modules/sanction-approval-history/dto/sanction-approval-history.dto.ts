import { Employee } from 'src/modules/employee/entities/employee.entity';
import { Sanction } from 'src/modules/sanction/entities/sanction.entity';
import { ApproverPosition, StatusApproval } from 'src/shared/utils/enum';

export class CreateSanctionApprovalHistoryDto {
  position: ApproverPosition;
  sequence: number;
  status: StatusApproval;
  comment: string;
  sanction: Sanction;
  employee: Employee;
}
