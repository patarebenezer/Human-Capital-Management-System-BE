import {
  ReferenceObject,
  SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import {
  ApproverPosition,
  DiscussionForumStatus,
  ForumLevel,
} from 'src/shared/utils/enum';

export const CreateForumSchema: SchemaObject | ReferenceObject = {
  type: 'object',
  properties: {
    file: {
      type: 'string',
      format: 'binary',
    },
    name: {
      type: 'string',
    },
    schedule_at: {
      type: 'string',
      format: 'date',
    },
    schedule_time: {
      type: 'string',
    },
    level: {
      type: 'string',
      enum: Object.values(ForumLevel),
      default: ForumLevel.CENTRAL,
    },
    address: {
      type: 'string',
    },
    status: {
      type: 'string',
      enum: Object.values(DiscussionForumStatus),
      default: DiscussionForumStatus.WAITING_SANCTIONS,
    },
    members: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          position: {
            type: 'string',
            enum: Object.values(ApproverPosition),
            default: ApproverPosition.MEMBER,
          },
          employee: {
            type: 'object',
            properties: {
              short_nik: {
                type: 'string',
              },
            },
          },
        },
      },
    },
    ethics_lhpp_ids: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'file',
    'name',
    'schedule_at',
    'schedule_time',
    'level',
    'address',
    'status',
    'ethics_lhpp_ids',
  ],
};
