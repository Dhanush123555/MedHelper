import { Readable } from "stream";
import { getBucket } from "../config/gridfs.js";

export const uploadPdf = async (buffer, filename, metadata = {}) => {
    const bucket = getBucket();

    return new Promise((resolve, reject) => {
        const uploadStream = bucket.openUploadStream(filename, {
            contentType: 'applicatiob/pdf',
            metadata
        });

        Readable.from(buffer).pipe(uploadStream)
            .on('error', reject)
            .on('finish', () => {
                resolve({
                    provider: 'gridfs',
                    path: uploadStream.id.toString(),
                    sizeBytes: buffer.length
                });
            });
    });
}

export const downloadPdf = async (fileId) => {
  const bucket = getBucket();
  const chunks = [];

  return new Promise((resolve, reject) => {
    bucket.openDownloadStream(new mongoose.Types.ObjectId(fileId))
      .on('data', (chunk) => chunks.push(chunk))
      .on('error', reject)
      .on('end', () => resolve(Buffer.concat(chunks)));
  });
}

export const deletePdf = async (fileId) => {
  const bucket = getBucket();
  await bucket.delete(new mongoose.Types.ObjectId(fileId));
}