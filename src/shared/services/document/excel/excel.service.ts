import { BadRequestException, Injectable } from '@nestjs/common';
import * as dayjs from 'dayjs';
import { CellValue, Row, Workbook, Worksheet } from 'exceljs';
import { Readable } from 'stream';
import { DocumentParams } from './excel.type';
@Injectable()
export class ExcelService {
  private readonly encryptedTitleHeader: string = 'abaikan baris ini=';
  private readonly downloadTitleHeader: string = 'TANGGAL DOWNLOAD ';

  public readExcel = async (fileStream: Readable) => {
    const workbook = new Workbook();
    const parsedData: any = await new Promise((resolve, reject) => {
      const chunks: any[] = [];
      fileStream.on('data', (chunk) => chunks.push(chunk));
      fileStream.on('end', () =>
        this.processFileEnd(chunks, workbook, resolve, reject),
      );
      fileStream.on('error', reject);
    });
    return parsedData;
  };

  private readonly processFileEnd = async (
    chunks: any[],
    workbook: Workbook,
    resolve: (value?: unknown) => void,
    reject: (reason?: any) => void,
  ) => {
    try {
      const buffer = Buffer.concat(chunks);
      await workbook.xlsx.load(buffer);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        return reject(new BadRequestException('Empty data received'));
      }

      const firstRowValues = worksheet.getRow(1).values as CellValue[];

      // Filter out empty values
      // Check if all first row values are merge and center
      // if the row is merge and center like from A1 to A3, then it is uniform, example: ['A1', 'A1', 'A1']
      const isUniformFirstRow = this.checkUniformFirstRow(firstRowValues);

      // Special Logic for Budget Cascading to use Encrypted Title Header also Merge and Center
      if (isUniformFirstRow) {
        this.processUniformFirstRow(worksheet, resolve, reject);
      } else {
        this.processNonUniformFirstRow(worksheet, resolve, reject);
      }
    } catch (error) {
      reject(error);
    }
  };

  private readonly checkUniformFirstRow = (firstRowValues: CellValue[]) => {
    const nonEmptyFirstRowValues = firstRowValues.filter(Boolean);
    return nonEmptyFirstRowValues.every((x) => x === nonEmptyFirstRowValues[0]);
  };

  private readonly processUniformFirstRow = (
    worksheet: Worksheet,
    resolve: (value?: unknown) => void,
    reject: (reason?: any) => void,
  ) => {
    const headers: string[] = [];

    // Find index which row is not contain merge and center
    const headerIndex = this.findHeaderIndex(worksheet);

    this.setHeaders(worksheet.getRow(headerIndex), headers);
    const rows = this.extractRows(worksheet, headers, headerIndex);
    this.handleUniformResult(rows, resolve, reject);
  };

  private readonly findHeaderIndex = (worksheet: Worksheet): number => {
    for (let i = 1; i <= worksheet.rowCount; i++) {
      const rowValues = worksheet.getRow(i).values as CellValue[];
      const nonEmptyRowValues = rowValues.filter(Boolean);
      if (nonEmptyRowValues.some((x) => x !== nonEmptyRowValues[0])) {
        return i;
      }
    }
    return 0;
  };

  private readonly extractRows = (
    worksheet: Worksheet,
    headers: string[],
    headerIndex: number,
  ): any[] => {
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber >= headerIndex || this.isEncryptedRow(row, rowNumber)) {
        rows.push(this.getRowData(row, headers));
      }
    });
    return rows;
  };

  private readonly handleUniformResult = (
    rows: any[],
    resolve: (value?: unknown) => void,
    reject: (reason?: any) => void,
  ) => {
    if (rows.length === 0) {
      return reject(new BadRequestException('Empty data received'));
    }

    const encryptedValueRow = this.findEncryptedValueRow(rows);

    const result = {
      encryptedValue: encryptedValueRow
        ? Object.values(encryptedValueRow)[0]
        : undefined,
      data: this.filterRows(rows),
    };
    resolve(result);
  };

  private readonly findEncryptedValueRow = (rows: any[]): any => {
    return rows.find((row) =>
      Object.values(row).some((value) =>
        (value as string).startsWith(this.encryptedTitleHeader),
      ),
    );
  };

  private readonly filterRows = (rows: any[]): any[] => {
    return rows.filter(
      (row) =>
        !Object.values(row).some((value) =>
          (value as string).startsWith(this.encryptedTitleHeader),
        ) &&
        !Object.values(row).includes('Kode COA') &&
        !Object.values(row).some((value) =>
          (value as string).startsWith(this.downloadTitleHeader),
        ),
    );
  };

  private readonly processNonUniformFirstRow = (
    worksheet: Worksheet,
    resolve: (value?: unknown) => void,
    reject: (reason?: any) => void,
  ) => {
    const headers: string[] = [];
    this.setHeaders(worksheet.getRow(1), headers);
    const rows = this.extractNonUniformRows(worksheet, headers);

    if (rows.length === 0) {
      return reject(new BadRequestException('Empty data received'));
    }

    resolve(rows);
  };

  private readonly extractNonUniformRows = (
    worksheet: Worksheet,
    headers: string[],
  ): any[] => {
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        rows.push(this.getRowData(row, headers));
      }
    });
    return rows;
  };

  private setHeaders(row: Row, headers: string[]) {
    row.eachCell((cell, colNumber) => {
      headers[colNumber] = cell.value
        ?.toString()
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_');
    });
  }

  private getRowData(row: Row, headers: string[]) {
    const rowData: { [key: string]: any } = {};
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      rowData[headers[colNumber]] = cell.value?.toString().trim();
    });
    return rowData;
  }

  private isEncryptedRow(row: Row, rowNumber: number) {
    if (
      row.getCell(rowNumber).value === undefined ||
      row.getCell(rowNumber).value === null
    ) {
      return false;
    }

    return (row.getCell(rowNumber).value as string).startsWith(
      this.encryptedTitleHeader,
    );
  }

  async exportExcel(params: DocumentParams) {
    const book = new Workbook();
    const sheet = book.addWorksheet(
      params.title.title.replace(/-/g, ' ').toUpperCase(),
    );
    const filename = `${params.title.title}_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;

    await this.addHeader(sheet, params.header, params.title);
    if (params.data) {
      this.addData(sheet, params.data);
    }

    this.AdjustColumnWidth(sheet);

    const buffer = await this.saveWorkbookToBuffer(book);

    return {
      buffer,
      filename,
    };
  }

  private async addHeader(
    sheet: Worksheet,
    header: string | string[],
    title: {
      title: string;
      unitKerja?: string;
      periode?: string;
      encryptedData?: string;
    },
  ) {
    const headerLength = header.length;
    const currentDate = dayjs().locale('id').format('DD MMMM YYYY');

    const mergeAndSetCell = (row: number, value: string) => {
      sheet.mergeCells(
        `A${row}:${String.fromCharCode(64 + headerLength)}${row}`,
      );
      sheet.getCell(`A${row}`).value = value;
      sheet.getCell(`A${row}`).alignment = { horizontal: 'center' };
      sheet.getCell(`A${row}`).font = { bold: true, size: 12 };
    };

    let currentRow = 1;
    if (title.title) {
      mergeAndSetCell(currentRow, `DATA "${title.title.toUpperCase()}" STREAM`);
      currentRow++;
    }

    if (title.periode) {
      mergeAndSetCell(currentRow, `PERIODE ${title.periode.toUpperCase()}`);
      currentRow++;
    }

    mergeAndSetCell(currentRow, `${this.downloadTitleHeader} ${currentDate}`);
    currentRow++;

    if (title.encryptedData) {
      mergeAndSetCell(
        currentRow,
        `${this.encryptedTitleHeader}${title.encryptedData}`,
      );
      const cell = sheet.getCell(`A${currentRow}`);
      cell.protection = {
        locked: true,
        hidden: true,
      };
      cell.style = {
        font: {
          size: 10,
          color: { argb: 'FFFFFF' },
        },
      };
      currentRow++;
    }

    const formatHeader = (item: string) => {
      return item
        .replace(/_/g, ' ')
        .replace(/(?:^|\s)\S/g, (a) => a.toUpperCase());
    };

    const formattedHeader = Array.isArray(header)
      ? header.map(formatHeader)
      : [formatHeader(header)];

    sheet.addRow(formattedHeader);

    // Styling
    const headerCellCount = formattedHeader.length;
    const headerRow = sheet.getRow(currentRow);

    for (let i = 1; i <= headerCellCount; i++) {
      const cell = headerRow.getCell(i);
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' },
        bottom: { style: 'thin' },
      };
    }
  }

  private addData(sheet: Worksheet, data: any) {
    data.forEach((row: any) => {
      for (const key in row) {
        if (row[key] === null) {
          row[key] = '';
        } else if (typeof row[key] === 'number' && row[key] < 0) {
          row[key] = `(${Math.abs(row[key])})`;
        }
      }

      const values = Object.values(row);

      sheet.addRow(values).eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          right: { style: 'thin' },
          bottom: { style: 'thin' },
        };

        if (colNumber === 1) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });
  }

  private AdjustColumnWidth(sheet: Worksheet, minimalWidth = 10) {
    const hasMoreThanFiveColumns = sheet.columns.length > 5;

    sheet.columns.forEach((column) => {
      let maxColumnLength = minimalWidth;

      column.eachCell({ includeEmpty: true }, (cell) => {
        if (+cell.row > 3) {
          let cellWidth: any;

          if (cell.value === null || cell.value === undefined) {
            cellWidth = 0;
          } else if (typeof cell.value === 'object') {
            cellWidth = JSON.stringify(cell.value).length;
          } else {
            cellWidth = cell.value.toString().length;
          }

          maxColumnLength = Math.max(maxColumnLength, cellWidth);
        }
      });

      column.width = hasMoreThanFiveColumns ? maxColumnLength : 16;
    });
  }

  private async saveWorkbookToBuffer(workbook: Workbook): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      workbook.xlsx
        .writeBuffer()
        .then((buffer: Buffer) => {
          resolve(buffer);
        })
        .catch((error: Error) => {
          reject(error);
        });
    });
  }
}
