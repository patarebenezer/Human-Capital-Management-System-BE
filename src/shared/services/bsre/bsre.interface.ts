import { BsreSignDocumentDto } from './bsre-sign-document.dto';

export const BsreServiceToken = Symbol('BsreServiceToken');

export interface BsreService {
  signDocument(dto: BsreSignDocumentDto): Promise<any>;
}
