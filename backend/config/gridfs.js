import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

let bucket;

const getBucket = async () => {
  if (!bucket) {
    bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: 'sourcePdfs'   // creates sourcePdfs.files / sourcePdfs.chunks
    });
  }
  return bucket;
}

export default getBucket;