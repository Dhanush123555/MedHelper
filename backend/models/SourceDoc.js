import mongoose from "mongoose";
const { Schema } = mongoose;

const sourceSchema = new Schema({
  // Identity & dedup — critical for daily ingestion to avoid reprocessing
  externalId: { type: String, index: true },   // PMID, DOI, arXiv ID, etc.
  doi: { type: String, index: true, sparse: true },
  contentHash: { type: String, index: true },  // hash of raw text, catches duplicate uploads

  title: { type: String, required: true },
  authors: [{ name: String, affiliation: String }],
  journal: String,
  publishedDate: Date,
  ingestedDate: { type: Date, default: Date.now },

  sourceType: {
    type: String,
    enum: ['manual_upload', 'daily_batch', 'api_feed'],
    required: true
  },
  feedSource: String,        // e.g. "PubMed", "bioRxiv" — which daily feed it came from

  fileType: { type: String, enum: ['pdf', 'xml', 'html'], required: true },
  storage: {
    provider: { type: String, default: 's3' },
    path: String,
    sizeBytes: Number
  },

  status: {
    type: String,
    enum: ['pending', 'processing', 'ready', 'failed', 'retracted', 'superseded'],
    default: 'pending',
    index: true
  },
  error: String,
  retryCount: { type: Number, default: 0 },

  // Versioning — medical lit gets corrected/retracted
  version: { type: Number, default: 1 },
  supersededBy: { type: Schema.Types.ObjectId, ref: 'Source', default: null },
  retractedAt: { type: Date, default: null },
  retractionReason: String,

  chunkCount: { type: Number, default: 0 },

  metadata: {
    specialty: [String],          // ["cardiology", "oncology"]
    studyType: String,            // "RCT", "meta-analysis", "case-report"
    meshTerms: [String],          // MeSH headings if pulling from PubMed
    license: String,
    customFields: Schema.Types.Mixed
  },

  embeddingConfig: {
    model: String,
    chunkSize: Number,
    chunkOverlap: Number
  }
}, { timestamps: true });

sourceSchema.index({ externalId: 1, version: 1 }, { unique: true, sparse: true });
sourceSchema.index({ status: 1, sourceType: 1 });
sourceSchema.index({ feedSource: 1, ingestedDate: -1 });
const SourceDoc = mongoose.models.SourceDoc || mongoose.model("SourceDoc", sourceSchema)

export default SourceDoc;