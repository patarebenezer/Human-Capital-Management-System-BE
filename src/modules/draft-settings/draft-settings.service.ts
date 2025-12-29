import { InjectRepository } from '@nestjs/typeorm';
import * as Handlerbars from 'handlebars';
import * as moment from 'moment';
import { Repository } from 'typeorm';
import { DraftSetting } from './entities/draft-settings.entity';

export class DraftSettingService {
  constructor(
    @InjectRepository(DraftSetting)
    private readonly draftSettingRepository: Repository<DraftSetting>,
  ) {}

  async getDraftSettingByJenisPhk(templateType: string) {
    const draftSetting = await this.draftSettingRepository.findOne({
      where: { templateName: templateType },
    });
    return draftSetting;
  }

  async generateTemplate(data: any, name: string) {
    const draftSetting = await this.draftSettingRepository.findOne({
      where: { templateName: name },
    });
    return await this.populateTemplate(
      draftSetting.content,
      draftSetting.pasalPenetapan,
      data,
    );
  }
  private async populateTemplate(
    template: any,
    pasalPenetapan: string,
    data: any,
  ) {
    return JSON.parse(
      Handlerbars.compile(template)({
        document_number: data.document_number,
        employee_name: data.employeeData.name,
        employee_nik: data.employeeData.short_nik,
        branchName: data.employeeData.branch_name,
        birth_date: data.employeeData.dob,
        grade: `${data.employeeData.grade_code}/${data.employeeData.grade_name}`,
        start_date: data.employeeData.join_date,
        years_of_service: moment
          .duration(
            moment(data.submissionPhk.start_date).diff(
              moment(data.employeeData.join_date),
            ),
          )
          .humanize(),
        last_position: data.employeeData.position_name,
        resignation_date: data.submissionPhk.start_date,
        resignation_notice_date: new Date(
          data.submissionPhk.created_at,
        ).toLocaleDateString('id-ID'),
        effective_date: data.employeeData.start_date,
        pasal_penetapan: pasalPenetapan,
        issue_date: new Date().toLocaleDateString('id-ID'),
        distribution_1: data.distribution[0]?.positionName,
        distribution_2: data.distribution[1]?.positionName,
        area_name: data.distribution[0]?.city,
        branch_name: data.distribution[1]?.city,
        signatory_name: data.signatory.name,
        signatory_nik: data.signatory.short_nik,
      }),
    );
  }
}
