import { v2 as cloudinary } from "cloudinary";
import type { ImageStorage, UploadSignature } from "../application/ports/image-storage";

type Credentials = { cloudName: string; apiKey: string; apiSecret: string };

export class CloudinaryImageStorage implements ImageStorage {
  constructor(private readonly credentials: Credentials) {}

  /** The browser uploads straight to Cloudinary with this signature, so the secret never leaves the server. */
  async createUploadSignature(folder: string): Promise<UploadSignature> {
    const { cloudName, apiKey, apiSecret } = this.credentials;
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, apiSecret);
    return { signature, timestamp, apiKey, cloudName, folder };
  }

  async delete(publicId: string): Promise<void> {
    const { cloudName, apiKey, apiSecret } = this.credentials;
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    await cloudinary.uploader.destroy(publicId);
  }
}
