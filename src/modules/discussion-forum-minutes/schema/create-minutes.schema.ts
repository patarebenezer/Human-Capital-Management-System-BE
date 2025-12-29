import {
  ReferenceObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export const CreateMinutesSchema: SchemaObject | ReferenceObject = {
  type: 'object',
  properties: {
    file: {
      type: 'string',
      format: 'binary',
    },
    comment: {
      type: 'string',
    },
    employee: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
      },
    },
    lhpp: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
      },
    },
  },
  required: ['file', 'employee', 'lhpp'],
};
