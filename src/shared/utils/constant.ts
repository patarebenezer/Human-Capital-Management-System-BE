import { HttpStatus } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { Role, TresponseMessage } from './constant.type';

dotenv.config();

export const serviceCode: string = String(process.env.SERVICE_CODE);

export const accessParamType = {
  getMenu: 'get-menu',
  getAccess: 'get-access',
  managementAccess: 'management-access',
  endpointAccess: 'endpoint-access',
};

export const serviceContext = {
  lookup: 'lookup',
};

export const jenisKantor = {
  PUSAT: 1,
  WILAYAH: 2,
  AREA: 3,
  KANTOR_PEMERIKSAAN: 4,
  CABANG: 5,
  CABANG_SYARIAH: 6,
  UPC: 7,
  UPCS: 8,
  INSPEKTORAT: 9,
};

export const responseMessage: TresponseMessage = {
  SUCCESS: {
    httpStatus: HttpStatus.OK,
    caseCode: '00',
    message: 'Success',
  },
  SUCCESS_UPDATE: {
    httpStatus: HttpStatus.OK,
    caseCode: '01',
    message: 'Successfully Updated',
  },
  SUCCESS_DELETE: {
    httpStatus: HttpStatus.OK,
    caseCode: '02',
    message: 'Successfully Deleted',
  },
  SUCCESSFULLY_CREATED: {
    httpStatus: HttpStatus.CREATED,
    caseCode: '00',
    message: 'Successfully created',
  },
  BAD_REQUEST: {
    httpStatus: HttpStatus.BAD_REQUEST,
    caseCode: '00',
    message: 'Bad Request',
  },
  UNAUTHORIZED_AUTH: {
    httpStatus: HttpStatus.UNAUTHORIZED,
    caseCode: '00',
    message: 'Unauthorized Auth',
  },
  UNAUTHORIZED_ROLES: {
    httpStatus: HttpStatus.UNAUTHORIZED,
    caseCode: '01',
    message: 'Unauthorized Roles',
  },
  NOT_FOUND: {
    httpStatus: HttpStatus.NOT_FOUND,
    caseCode: '00',
    message: 'Not Found',
  },
  DUPLICATE: {
    httpStatus: HttpStatus.CONFLICT,
    caseCode: '00',
    message: 'Duplicate Data',
  },
  INTERNAL_SERVER_ERROR: {
    httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
    caseCode: '00',
    message: 'Internal Server Error',
  },
};

export const eventNames = {
  terminationDateChange: 'termination-date.change',
  submissionPhkAbsenSend: 'submission-phk-absen.send',
  forumRecommendationSend: 'forum.recommendation.send',
  submissionPhkAbsenApproval: 'submission-phk-absen.approval',
  submissionPhkSend: 'submission-phk.send',
  submissionPhkApproval: 'submission-phk.approval',
  submissionPhkAllApprove: 'submission-phk.all-approve',
  submissionPhkReject: 'submission-phk.reject',
  submissionPhkSendApprovalParentLeader:
    'submission-phk.send-approval-parent-leader',
  submissionPhkSendApprovalLeader: 'submission-phk.send-approval-leader',
};

export const emailTemplateNotifications = {
  employeeApprovalReject: `
    Kepada Yth. Bapak/Ibu $name
  Pengajuan $phkType Anda tidak disetujui oleh Atasan langsung
  Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
  Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
  Salam Hormat
  `,
  employeeApprovalAccept: `
    Kepada Yth. Bapak/Ibu $name
  Berikut ini terlampir Surat $phkType Anda yang telah disetujui oleh Approval
  Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
  Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
  Salam Hormat
  `,
  //done
  employeeCallLetter: `
      Kepada Yth. Bapak/Ibu $name
  Anda mendapatkan Surat Pemanggilan Karyawan Mangkir dari Atasan langsung Anda
  Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
  Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
  Salam Hormat
`,
  adminOffboardingTask: `
    Kepada Yth. Bapak/Ibu $name
  Terdapat karyawan yang telah menyelesaikan tugas 
  Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
  Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
  Salam Hormat
  `,
  //done
  adminAllApprove: `
  Kepada Yth. Bapak/Ibu $name
Surat PHK telah disetujui oleh Approval Ketiga
Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
Salam Hormat
  `,
  adminReject: `
  Kepada Yth. Bapak/Ibu $name
Pengajuan Approval Surat PHK Anda direject oleh Approval
Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
Salam Hormat
  `,
  leaderFromKaryawan: `
  Kepada Yth. Bapak/Ibu $name
Terdapat karyawan yang melakukan pengajuan PHK
Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
Salam Hormat
  `,
  //done
  indirectLeaderFromKaryawan: `
  Kepada Yth. Bapak/Ibu $name
Terdapat pengajuan Surat PHK Mangkir dari bawahan Anda yang perlu direview
Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
Salam Hormat
  `,
  //done
  approval123: `
  Kepada Yth. Bapak/Ibu $name
Terdapat pengajuan Approval Surat PHK $phkType yang perlu Anda Review dan Tindak Lanjut
Mohon agar segera melakukan pengecekan pada HCMS dan pilih Exit Management: hcms.pegadaian.co.id
Demikian disampaikan, atas perhatiannya diucapkan terimakasih.
  `,
};

export const role: Role = {
  ADMIN: 'ADM',
  SUPER_ADMIN: 'SADM',
  USER: 'USR',
  USER_KANWIL: 'USRWIL',
  KEUANGAN_KANWIL: 'KEUWIL',
};

export const jobCode = {
  DIRE: 'DIRE',
  DIRU: 'DIRU',
};

export const unitKerja = {
  RENSTRA: '00033',
  SPI: '00012',
};

export const typeOauthMCGW: string = 'MCGW';

export const minGradeNikQ: number = 10;

export const uploadFileConfig = {
  MAX: {
    size: 5 * 1024 * 1024,
    get formattedSize() {
      return (this.size / 1024 / 1024).toFixed(2);
    },
    count: 9,
  },
  MIN: {
    size: 1 * 1024 * 1024,
  },
};

export const hirarkiLevelData = {
  DEP: 'departemen',
  DIV: 'divisi',
};

export const unitKerjaKhusus = {
  SPI: '00012',
  INSPEKTORAT_WILAYAH_2: '0001203',
  INSPEKTORAT_WILAYAH_1: '0001205',
  INSPEKTORAT_WILAYAH_3: '0001206',
};

export const pelunasanTagihanType = {
  PINJAMAN_INTERNAL: 'pinjaman-internal',
  GANTI_RUGI: 'ganti-rugi',
  IKATAN_DINAS: 'ikatan-dinas',
};

export const pelunasanTagihanStatus = {
  UNPAID: 'UNPAID',
  PAID: 'PAID',
  PENDING: 'PENDING',

  OVERDUE: 'overdue',
  PARTIAL: 'partial',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

export const statusDearis = {
  RETURNED: 'RETURNED',
};

export const positionCode = {
  KADEP_APPROVAL: 'KADP0002808',
};

export const ARRAY_FIELDS = [
  'aggravating_factors',
  'mitigating_factors',
  'method_of_operations',
  'company_losses',
];

export const NUMERIC_FIELDS = ['settlement_money', 'actual_material_loss'];

export const OBJECT_FIELDS = ['employee', 'lhpp'];

export const OFFICE_LOCATION = {
  KANTOR_PUSAT: 1,
  KANTOR_WILAYAH_I: 2,
};
