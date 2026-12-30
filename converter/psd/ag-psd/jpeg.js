// In place of the JPEG reader of ag-psd, which ports code of poppler. Only the small preview in a PSD is a JPEG, and hikite does not ask for it.
export const decodeJpeg = () => { throw new Error('this build reads no JPEG'); };
