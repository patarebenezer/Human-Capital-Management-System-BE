import {
  ReferenceObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export const SubmitSanctionSchema: SchemaObject | ReferenceObject = {
  type: 'object',
  properties: {
    comment: {
      type: 'string',
    },
    sanction: {
      type: 'string',
    },
    consequence: {
      type: 'string',
    },
    file_sanction: {
      type: 'string',
      format: 'binary',
    },
    file_company_loss: {
      type: 'string',
      format: 'binary',
    },
  },
  required: ['sanction', 'consequence', 'file_sanction'],
};
