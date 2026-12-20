/** Parameters the browser needs to upload a file straight to the image provider. */
export type UploadSignature = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
};

export interface ImageStorage {
  createUploadSignature(folder: string): Promise<UploadSignature>;
  delete(publicId: string): Promise<void>;
}
