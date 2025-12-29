import { DiscussionForum } from 'src/modules/discussion-forum/entities/discussion-forum.entity';
import { ForumMembers } from 'src/modules/discussion-forum/entities/forum-members.entity';
import { Employee } from 'src/modules/employee/entities/employee.entity';
import { EthicsLhpp } from 'src/modules/ethics-lhpp/entities/ethics-lhpp.entity';
import { StatusApproval } from 'src/shared/utils/enum';

export class CreateForumApprovalHistoryDto {
  discussion_forum_id: string;
  discussion_forum: DiscussionForum;
  sequence: number;
  status: StatusApproval;
  comment: string;
  forum_member: ForumMembers;
  employee_id: string;
  employee: Employee;
  lhpp_id: string;
  lhpp: EthicsLhpp;
}
