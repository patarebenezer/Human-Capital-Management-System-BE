import {
  ReferenceObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export const ReleaseSanctionSchema: SchemaObject | ReferenceObject = {
  type: 'object',
  properties: {
    letter_number: {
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
  required: ['file_sanction'],
};
