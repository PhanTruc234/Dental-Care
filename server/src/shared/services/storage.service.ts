import { Client } from "minio";
import { env } from "../configs/dotenv.js";
import { logger } from "../configs/logger.js";

export const minioClient = new Client({
    endPoint: env.MINIO_ENDPOINT,
    port: Number(env.MINIO_PORT),
    useSSL: env.MINIO_USE_SSL === "true",
    accessKey: env.MINIO_ACCESS_KEY,
    secretKey: env.MINIO_SECRET_KEY,
});

export const ensureBucket = async () => {
    try {
        const exists = await minioClient.bucketExists(env.MINIO_BUCKET);

        if (!exists) {
            await minioClient.makeBucket(env.MINIO_BUCKET);
            logger.info(`Created MinIO bucket: ${env.MINIO_BUCKET}`);
        } else {
            logger.info(`MinIO bucket is ready: ${env.MINIO_BUCKET}`);
        }
    } catch (error: any) {
        logger.error("Failed to initialize MinIO bucket", error);
        throw error;
    }
}
export const uploadFile = async (key: string, buffer: Buffer, contentType: string) => {
    await minioClient.putObject(env.MINIO_BUCKET, key, buffer, buffer.length, { "Content-Type": contentType });
    return key;
};

export const getPresignedUrl = (key: string, expirySeconds = 300) =>
    minioClient.presignedGetObject(env.MINIO_BUCKET, key, expirySeconds);

export const deleteFile = (key: string) => minioClient.removeObject(env.MINIO_BUCKET, key);
export const downloadFile = (key: string): Promise<Buffer> =>
    new Promise((resolve, reject) => {
        minioClient.getObject(env.MINIO_BUCKET, key)
            .then((stream) => {
                const chunks: Buffer[] = [];
                stream.on("data", (c) => chunks.push(c as Buffer));
                stream.on("end", () => resolve(Buffer.concat(chunks)));
                stream.on("error", reject);
            })
            .catch(reject);
    });