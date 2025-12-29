import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import { SubmissionPhkAbsenSendEvent } from 'src/modules/submission-phk-absen/event/submission-phk-absen-send.event.dto';
import { SubmissionPhkApprovalLeaderEvent } from 'src/modules/submission-phk-employee/event/submission-phk-leader.event';
import { SubmissionPhkAllAdminEvent } from 'src/modules/submission-phk/event/submission-phk-all-admin.event';
import { SubmissionPhkSendApprovalEvent } from 'src/modules/submission-phk/event/submission-phk-send-approval.event';
import { SubmissionPhkSendEvent } from 'src/modules/submission-phk/event/submission-phk-send.event';
import {
  emailTemplateNotifications,
  eventNames,
} from 'src/shared/utils/constant';
import { EmailService } from './email.interface';

@Injectable()
export class EmailServiceImpl implements EmailService {
  private readonly logger = new Logger(EmailServiceImpl.name);
  constructor(
    private readonly configService: ConfigService,
    private readonly mailerService: MailerService,
  ) {}

  @OnEvent(eventNames.submissionPhkAbsenSend, { async: true })
  async sendSuratPemanggilanEmail(
    data: SubmissionPhkAbsenSendEvent,
  ): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Surat Pemanggilan Email', data);
      return 'success';
    }

    if (!data.file || !data.submissionPhkAbsen?.email) {
      this.logger.error('File or submissionPhkAbsen email is missing');
      return 'error';
    }

    try {
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: data.submissionPhkAbsen.email,
        subject: 'Surat Pemanggilan',
        text: emailTemplateNotifications.employeeCallLetter.replace(
          '$name',
          data.submissionPhkAbsen.name,
        ),
        attachments: [
          {
            filename: data.file?.originalname,
            content: data.file?.buffer,
            contentType: data.file?.mimetype,
          },
        ],
      });

      this.logger.log(
        'Surat Pemanggilan Email Sent to:' + data.submissionPhkAbsen.email,
      );

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.submissionPhkSend, { async: true })
  async sendSkPhkEmail(data: SubmissionPhkSendEvent): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending SK PHK Email', data);
      return 'success';
    }

    if (!data.file || !data.employee?.email) {
      this.logger.error('File or employee email is missing');
      return 'error';
    }

    try {
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: data.employee.email,
        subject: 'SK PHK',
        text: 'See attached file.\n\n\n',
        attachments: [
          {
            filename: data.file?.originalname,
            content: data.file?.buffer,
            contentType: data.file?.mimetype,
          },
        ],
      });

      this.logger.log('SK PHK Email Sent to:' + data.employee.email);

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.terminationDateChange, { async: true })
  async sendTerminationDateChange(data: any): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Termination Date Change Email', data);
      return 'success';
    }

    if (!data?.employee) {
      this.logger.error('Payload employee tidak ditemukan.');
      return 'error';
    }

    const leaderEmail = data.employee?.leaderEmail;
    const employeeEmail = data.employee?.employeeEmail;

    if (!leaderEmail && !employeeEmail) {
      this.logger.error('Email leader dan karyawan tidak ditemukan.');
      return 'error';
    }

    const formatDate = (input: string | Date | undefined) => {
      if (!input) return 'N/A';
      const d = typeof input === 'string' ? new Date(input) : input;
      if (Number.isNaN(d.getTime())) return String(input);
      const locale = process.env.DATE_LOCALE ?? 'id-ID';
      const options: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      };
      return d.toLocaleDateString(locale, options);
    };

    const employeeName = data.employee?.name;
    const pasalPelanggaran = data.pasalPelanggaran;
    const deskripsiPerbuatan = data.submission_phk_type_name;
    const nomorLHPP = data.nomorLHPP;
    const tanggalLHPP = formatDate(data.tanggalLHPP);
    const forumPembahasan = data.forumPembahasan;
    const tanggalDiterima = formatDate(data.start_date);
    const textBody = `
Yth. ${employeeName ?? '[Nama Karyawan / Pelaku Perkara]'},

Sehubungan dengan dugaan pelanggaran terhadap ${pasalPelanggaran ?? '[Pasal Pelanggaran]'}, dengan perbuatan, yaitu: ${deskripsiPerbuatan ?? '[Deskripsi Perbuatan]'}, dengan ini disampaikan beberapa hal sebagai berikut:

1. Bahwa kasus tersebut telah dilimpahkan melalui LHPP Nomor ${nomorLHPP ?? '[Nomor LHPP]'} tanggal ${tanggalLHPP ?? '[Tanggal LHPP]'}, serta telah diterima oleh Forum Pembahasan ${forumPembahasan ?? '[Pusat/Wilayah]'} pada tanggal ${tanggalDiterima ?? '[Tanggal Diterimanya LHPP dari IAIS ke Exit Management]'}.

2. Bahwa oleh karena kasus tersebut akan diperiksa oleh Forum Pembahasan ${forumPembahasan ?? '[Pusat/Wilayah]'}, maka merujuk Lampiran I BAB III Huruf c Angka 4 Peraturan Direksi No. 85 Tahun 2024 tentang Pedoman Pemeriksaan Pelanggaran, Saudara dapat menyampaikan secara tertulis kepada Ketua Forum Pembahasan ${forumPembahasan ?? '[Pusat/Wilayah]'} berupa klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan paling lambat 10 (sepuluh) hari kerja semenjak surat ini diterima.

3. Bahwa apabila Saudara tidak menyampaikan klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan sampai dengan batas waktu tersebut di atas, maka berkas dari Tim SPI dianggap cukup untuk dijadikan bahan pemeriksaan oleh Forum Pembahasan ${forumPembahasan ?? '[Pusat/Wilayah]'}.

4. Terhadap jawaban klarifikasi yang Saudara buat agar dikirimkan melalui sarana e-office dan email hi.pusat@pegadaian.co.id.

Demikian disampaikan, atas perhatian Saudara diucapkan terima kasih.

Hormat kami,
${process.env.EMAIL_SENDER_NAME ?? ''}
`.trim();

    try {
      const recipients = [leaderEmail, employeeEmail].filter(Boolean).join(',');
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: recipients,
        subject: 'Perubahan Tanggal Pengakhiran Hubungan Kerja',
        text: textBody,
        attachments: data.file
          ? [
              {
                filename: data.file?.originalname,
                content: data.file?.buffer,
                contentType: data.file?.mimetype,
              },
            ]
          : [],
      });

      this.logger.log(`Termination Date Change Email Sent to: ${recipients}`);

      return 'success';
    } catch (error) {
      this.logger.error('Gagal mengirim email perubahan tanggal PHK:', error);
      return 'error';
    }
  }

  @OnEvent(eventNames.forumRecommendationSend, { async: true })
  async sendClarificationEmail(data: SubmissionPhkSendEvent): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Surat Klarifikasi Email', data);
      return 'success';
    }

    if (!data.file || !data.employee?.email) {
      if (process.env.LOG_LEVEL === 'debug') {
        this.logger.warn('File or employee email is missing');
      }
      return process.env.DEFAULT_RETURN ?? 'error';
    }
    function formatTanggal(input: string | Date) {
      const d = typeof input === 'string' ? new Date(input) : input;
      if (Number.isNaN(d.getTime())) return String(input);

      const locale = process.env.DATE_LOCALE ?? 'id-ID';
      const options: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      };

      return d.toLocaleDateString(locale, options);
    }
    const employeeName = data.employee?.name;
    const employeeEmail = data.employee?.email;
    const lhppNumber = data.submissionPhk.ethicsLhpp.lhpp_number;
    const forumRegion = data.submissionPhk.ethicsLhpp.forum_recommendations;
    const lhppDate = data.employee.created_at;
    const lhppReceivedDate = data.submissionPhk.ethicsLhpp.updated_date;
    const violationArticle = data.submissionPhk.ethicsLhpp.employees;
    const deadlineStr = formatTanggal(
      data.submissionPhk.ethicsLhpp.audit_end_date ??
        process.env.CLARIFICATION_DEADLINE,
    );
    const violationDescription =
      data.submissionPhk.ethicsLhpp.violation_chronology;
    const senderName = process.env.EMAIL_SENDER_NAME;
    const senderPosition = process.env.EMAIL_SENDER_POSITION;
    const senderCompany = process.env.EMAIL_SENDER_COMPANY;
    const senderContact =
      process.env.EMAIL_SENDER_CONTACT ?? process.env.SMTP_USERNAME;

    const textBody = `
Yth. ${employeeName},

Sehubungan dengan dugaan pelanggaran terhadap ${employeeName}, dengan perbuatan yaitu: ${violationDescription}, dengan ini disampaikan beberapa hal sebagai berikut:

1. Bahwa kasus tersebut telah dilimpahkan melalui LHPP Nomor ${lhppNumber} tanggal ${lhppDate}, serta telah diterima oleh Forum Pembahasan ${forumRegion} pada tanggal ${lhppReceivedDate}.
2. Bahwa oleh karena kasus tersebut akan diperiksa oleh Forum Pembahasan ${forumRegion}, maka merujuk Lampiran I BAB III Huruf c Angka 4 Peraturan Direksi No. 85 Tahun 2024 tentang Pedoman Pemeriksaan Pelanggaran, Saudara dapat menyampaikan secara tertulis kepada Ketua Forum Pembahasan ${forumRegion} berupa klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan paling lambat 10 (sepuluh) hari kerja semenjak surat ini diterima.
3. Bahwa apabila Saudara tidak menyampaikan klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan sampai dengan batas waktu tersebut di atas, maka berkas dari Tim SPI dianggap cukup untuk dijadikan bahan pemeriksaan oleh Forum Pembahasan ${forumRegion}.
4. Terhadap jawaban klarifikasi yang Saudara buat agar dikirimkan melalui sarana e-office dan email hi.pusat@pegadaian.co.id.

Demikian disampaikan, atas perhatian Saudara diucapkan terima kasih.

Hormat kami,
${senderName}
${senderPosition}
${senderCompany}
${senderContact}
`.trim();

    const htmlBody = `
  <p>Yth. <strong>${employeeName}</strong>,</p>
  <p>Sehubungan dengan dugaan pelanggaran terhadap <strong>${violationArticle}</strong>, dengan perbuatan yaitu: ${violationDescription}, dengan ini disampaikan beberapa hal sebagai berikut:</p>
  <ol>
    <li>Bahwa kasus tersebut telah dilimpahkan melalui LHPP Nomor <strong>${lhppNumber}</strong> tanggal <strong>${deadlineStr}</strong>, serta telah diterima oleh Forum Pembahasan <strong>${forumRegion}</strong> pada tanggal <strong>${lhppReceivedDate}</strong>.</li>
    <li>Bahwa oleh karena kasus tersebut akan diperiksa oleh Forum Pembahasan <strong>${forumRegion}</strong>, maka merujuk <em>Lampiran I BAB III Huruf c Angka 4 Peraturan Direksi No. 85 Tahun 2024</em> tentang Pedoman Pemeriksaan Pelanggaran, Saudara dapat menyampaikan secara tertulis kepada Ketua Forum Pembahasan ${forumRegion} berupa klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan paling lambat <strong>10 (sepuluh) hari kerja</strong> semenjak surat ini diterima.</li>
    <li>Bahwa apabila Saudara tidak menyampaikan klarifikasi, informasi, data-data tambahan dan/atau hal-hal lain sebagai bahan pembelaan sampai dengan batas waktu tersebut di atas, maka berkas dari Tim SPI dianggap cukup untuk dijadikan bahan pemeriksaan oleh Forum Pembahasan ${forumRegion}.</li>
    <li>Terhadap jawaban klarifikasi yang Saudara buat agar dikirimkan melalui sarana e-office dan email <a href="mailto:hi.pusat@pegadaian.co.id">hi.pusat@pegadaian.co.id</a>.</li>
  </ol>
  <p>Demikian disampaikan, atas perhatian Saudara diucapkan terima kasih.</p>
  <p>Hormat kami,<br/>
  <strong>${senderName}</strong><br/>
  ${senderPosition}<br/>
  ${senderCompany}<br/>
  ${senderContact}</p>
  `.trim();

    try {
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: employeeEmail,
        subject: `Surat Klarifikasi – LHPP ${lhppNumber}`,
        text: textBody,
        html: htmlBody,
        attachments: data.file
          ? [
              {
                filename: data.file?.originalname,
                content: data.file?.buffer,
                contentType: data.file?.mimetype,
              },
            ]
          : [],
      });

      this.logger.log('Clarification letter sent to: ' + employeeEmail);
      return 'success';
    } catch (error) {
      this.logger.error(error);
      return 'error';
    }
  }

  @OnEvent(eventNames.submissionPhkApproval, { async: true })
  async sendApprovalEmail(
    data: SubmissionPhkSendApprovalEvent,
  ): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Approval Email', data);
      return 'success';
    }

    try {
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: data.approver.email,
        text: emailTemplateNotifications.approval123.replace(
          '$name',
          data.approver.name,
        ),
        subject: 'Approval SK PHK',
      });

      this.logger.log('Approval email Sent to:' + data.approver.email);

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.submissionPhkAllApprove, { async: true })
  async sendAllApprove(data: SubmissionPhkAllAdminEvent): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending SK PHK Email', data);
      return 'success';
    }

    try {
      for (const approver of data.admins) {
        await this.mailerService.sendMail({
          from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
          to: approver.email,
          text: emailTemplateNotifications.adminAllApprove.replace(
            '$name',
            approver.name,
          ),
          subject: 'SK PHK Approved',
        });

        this.logger.log('SK PHK Approved email Sent to:' + approver.email);
      }

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.submissionPhkReject, { async: true })
  async sendReject(data: SubmissionPhkAllAdminEvent): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending SK PHK Email', data);
      return 'success';
    }

    try {
      for (const approver of data.admins) {
        await this.mailerService.sendMail({
          from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
          to: approver.email,
          text: emailTemplateNotifications.adminReject.replace(
            '$name',
            approver.name,
          ),
          subject: 'SK PHK Rejected',
        });

        this.logger.log('SK PHK Rejected email Sent to:' + approver.email);
      }

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.submissionPhkSendApprovalParentLeader, { async: true })
  async sendApprovalParentLeader(
    data: SubmissionPhkAllAdminEvent,
  ): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Pengajuan PHK Mangkir email', data);
      return 'success';
    }

    try {
      for (const approver of data.admins) {
        await this.mailerService.sendMail({
          from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
          to: approver.email,
          text: emailTemplateNotifications.indirectLeaderFromKaryawan.replace(
            '$name',
            approver.name,
          ),
          subject: 'Pengajuan PHK Mangkir',
        });

        this.logger.log(
          'Pengajuan PHK Mangkir email Sent to:' + approver.email,
        );
      }

      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }

  @OnEvent(eventNames.submissionPhkSendApprovalLeader, { async: true })
  async sendApprovalLeader(
    data: SubmissionPhkApprovalLeaderEvent,
  ): Promise<string> {
    if (['test'].includes(this.configService.get('NODE_ENV'))) {
      this.logger.log('Sending Pengajuan PHK email', data);
      return 'success';
    }

    try {
      await this.mailerService.sendMail({
        from: `"No-Reply" <${process.env.SMTP_USERNAME}>`,
        to: data.leader.email,
        text: emailTemplateNotifications.indirectLeaderFromKaryawan.replace(
          '$name',
          data.leader.name,
        ),
        subject: data.submissionPhk.submission_phk_type_name,
      });

      this.logger.log('Pengajuan PHK email Sent to:' + data.leader.email);
      return 'success';
    } catch (error) {
      this.logger.error(error);
    }
  }
}
