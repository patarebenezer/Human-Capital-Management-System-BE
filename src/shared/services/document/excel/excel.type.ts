export type DocumentParams = {
  header: string | string[];
  title: {
    title: string;
    unitKerja?: string;
    periode?: string;
    encryptedData?: string;
  };
  data?: any;
};
