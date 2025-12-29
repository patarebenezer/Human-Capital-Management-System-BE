const countRangeDate = (
  tanggalAwal: string | Date,
  tanggalAkhir: string | Date,
): string => {
  console.log('countRangeDate', tanggalAwal, tanggalAkhir);
  const start = new Date(tanggalAwal);
  const end = new Date(tanggalAkhir);

  let tahun = end.getFullYear() - start.getFullYear();
  let bulan = end.getMonth() - start.getMonth();

  if (bulan < 0) {
    tahun--;
    bulan += 12;
  }

  return `${tahun} tahun ${bulan} bulan`;
};

export { countRangeDate };
