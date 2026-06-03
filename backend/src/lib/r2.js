const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');

const r2Client = new S3Client({
    region: 'auto',
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    credentials: {
        accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY,
        secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
    },
});

const uploadToR2 = async (fileBuffer, mimetype, folder = 'uploads') => {
    const ext = mimetype.split('/')[1];
    const key = `${folder}/${uuidv4()}.${ext}`;

    await r2Client.send(
        new PutObjectCommand({
            Bucket: process.env.CLOUDFLARE_R2_BUCKET,
            Key: key,
            Body: fileBuffer,
            ContentType: mimetype,
        })
    );

    // Return the public URL
    const publicUrl = `${process.env.CLOUDFLARE_R2_ENDPOINT}/${process.env.CLOUDFLARE_R2_BUCKET}/${key}`;
    return publicUrl;
};

const deleteFromR2 = async (key) => {
    await r2Client.send(
        new DeleteObjectCommand({
            Bucket: process.env.CLOUDFLARE_R2_BUCKET,
            Key: key,
        })
    );
};

module.exports = { uploadToR2, deleteFromR2 };
