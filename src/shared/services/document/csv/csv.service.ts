import { BadRequestException, Injectable } from '@nestjs/common';
import { Readable } from 'node:stream';
import * as Papa from 'papaparse';

@Injectable()
export class CsvService {
  public async processCsvData(stream: Readable): Promise<any[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(stream, {
        header: true,
        worker: true,
        delimiter: ';',
        transformHeader: (header: any) => {
          return header.trim().toLowerCase().split(/\s+/).join('_');
        },
        complete: (results: any) => {
          if (!results.data?.length) {
            return reject(new BadRequestException('Empty data received'));
          }
          const hasInvalidCharacter = (value: any) => {
            return (
              typeof value === 'string' &&
              (value.includes(',') || value.includes('.'))
            );
          };

          const hasInvalidRow = (row: any) => {
            return Object.values(row).some(hasInvalidCharacter);
          };

          const findInvalidRow = (data: any) => {
            return data.find(hasInvalidRow);
          };

          const invalidRow = findInvalidRow(results.data);

          if (invalidRow) {
            const invalidKey = Object.keys(invalidRow).find(
              (key) =>
                typeof invalidRow[key] === 'string' &&
                (invalidRow[key].includes(',') ||
                  invalidRow[key].includes('.')),
            );
            return reject(
              new BadRequestException(
                `Invalid data received, key: ${invalidKey}, value: ${invalidRow[invalidKey]}, contains invalid character (,) or (.).`,
              ),
            );
          }

          resolve(results.data);
        },
        error: reject,
      });
    });
  }
}
