import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import {
  SanctionStatus,
  SortOrder,
  StatusApproval,
} from 'src/shared/utils/enum';
import { Repository } from 'typeorm';
import { EmployeeService } from '../employee/employee.service';
import { SanctionApprovalHistoryService } from '../sanction-approval-history/sanction-approval-history.service';
import { SanctionService } from '../sanction/sanction.service';
import { UpdateStatusSanctionApproval } from './dto/update-status-sanction-approval.dto';
import { SanctionApproval } from './entities/sanction-approval.entity';

@Injectable()
export class SanctionApprovalService {
  constructor(
    @InjectRepository(SanctionApproval)
    private readonly sanctionApprovalRepo: Repository<SanctionApproval>,
    private readonly employeeService: EmployeeService,
    private readonly sanctionService: SanctionService,
    private readonly approvalHistoryService: SanctionApprovalHistoryService,
  ) {}
  async getCurrentActiveApproval(id: string): Promise<SanctionApproval | null> {
    const queryBuilder = this.sanctionApprovalRepo
      .createQueryBuilder('approval')
      .where('approval.id = :id', { id })
      .andWhere('approval.status = :status', {
        status: StatusApproval.WAITING_APPROVAL,
      })
      .orderBy('approval.sequence', SortOrder.ASC);

    const result = await queryBuilder.getOne();

    return result;
  }

  async getPreviousApproval(
    id: string,
    sequence: number,
  ): Promise<SanctionApproval | null> {
    const queryBuilder = this.sanctionApprovalRepo
      .createQueryBuilder('approval')
      .where('approval.id = :id', { id })
      .andWhere('approval.status = :status', {
        status: StatusApproval.WAITING_APPROVAL,
      })
      .andWhere('approval.sequence = :sequence', { sequence })
      .orderBy('approval.sequence', SortOrder.ASC);

    const result = await queryBuilder.getOne();

    return result;
  }

  async updateStatus(
    id: string,
    dto: UpdateStatusSanctionApproval,
    agata: AgataHeaders,
  ): Promise<SanctionApproval> {
    try {
      const sanctionApproval = await this.sanctionApprovalRepo.findOne({
        where: { id },
        relations: ['employee', 'sanction'],
      });

      this.validateUpdateStatus(id, sanctionApproval);
      await this.validateLoginUser(agata.userId, agata);
      const authorizedMember =
        sanctionApproval.employee.short_nik === agata.userId;

      if (!authorizedMember) {
        throw new ForbiddenException(
          'You are not authorized to update this approval',
        );
      }

      const currentActive = await this.getCurrentActiveApproval(
        sanctionApproval.id,
      );

      if (currentActive.sequence > 0) {
        const previousApproval = await this.getPreviousApproval(
          sanctionApproval.id,
          currentActive.sequence - 1,
        );

        if (previousApproval)
          throw new BadRequestException(
            'Approval required for previous request before continuing',
          );
      }

      if (!currentActive || currentActive.id !== sanctionApproval.id) {
        throw new BadRequestException(
          'Approval must be the current active approval',
        );
      }

      sanctionApproval.status = dto.status;
      sanctionApproval.comment = dto.comment;
      sanctionApproval.approved_at = new Date();

      if (dto.status === StatusApproval.APPROVED) {
        await this.activateNextSequence(
          sanctionApproval.id,
          sanctionApproval.sequence,
        );
      } else {
        sanctionApproval.sanction.status = SanctionStatus.REJECTED_SANCTION;
      }

      const savedSanctionApproval =
        await this.sanctionApprovalRepo.save(sanctionApproval);

      if (savedSanctionApproval.status === StatusApproval.APPROVED) {
        const approvals = await this.getApprovalsBySanctionId(
          sanctionApproval.sanction.id,
        );
        const allApproved = approvals.every(
          (approval) => approval.status === StatusApproval.APPROVED,
        );

        if (allApproved) {
          sanctionApproval.sanction.status = SanctionStatus.NOT_SAVED;
        }
      }

      await this.sanctionService.save(sanctionApproval.sanction);

      delete savedSanctionApproval.id;
      await this.approvalHistoryService.save({
        ...savedSanctionApproval,
      });

      return { id, ...savedSanctionApproval };
    } catch (error) {
      console.error('Error:', error.message);
      throw error;
    }
  }

  private async activateNextSequence(
    id: string,
    currentSequence: number,
  ): Promise<void> {
    const nextApproval = await this.sanctionApprovalRepo.findOne({
      where: {
        id,
        sequence: currentSequence + 1,
      },
    });

    if (nextApproval) {
      nextApproval.status = StatusApproval.WAITING_APPROVAL;
      await this.sanctionApprovalRepo.save(nextApproval);
    }
  }

  private validateUpdateStatus(
    id: string,
    sanctionApproval: SanctionApproval,
  ): void {
    if (!sanctionApproval) {
      throw new NotFoundException(`Approval with ID '${id}' not found`);
    }

    if (sanctionApproval.status !== StatusApproval.WAITING_APPROVAL) {
      throw new BadRequestException(
        `The Status approval is ${sanctionApproval.status}, cannot update status`,
      );
    }
  }

  private async validateLoginUser(
    userId: string,
    agata: AgataHeaders,
  ): Promise<void> {
    const loginUser = await this.employeeService.findByNik(userId, agata);

    if (!loginUser)
      throw new NotFoundException(
        `Login User with userId '${userId}' not found`,
      );
  }

  private async getApprovalsBySanctionId(
    sanctionId: string,
  ): Promise<SanctionApproval[]> {
    return this.sanctionApprovalRepo
      .createQueryBuilder('sanction_approval')
      .leftJoinAndSelect('sanction_approval.sanction', 'sanction')
      .where('sanction.id = :sanctionId', { sanctionId })
      .getMany();
  }
}
