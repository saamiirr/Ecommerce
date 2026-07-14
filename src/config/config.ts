export const PORT = process.env.PORT ?? 8000;
export const DB_URI = process.env.DB_URI as string;

export const SALT_ROUND = parseInt(process.env.SALT_ROUND ?? '10');
export const IV_LENGTH = parseInt(process.env.IV_LENGTH ?? '16');
export const ENC_SECRET_KEY = Buffer.from(process.env.ENC_SECRET_KEY as string);

export const USER_ACCESS_TOKEN_SECRET_KEY = process.env
  .USER_ACCESS_TOKEN_SECRET_KEY as string;

export const USER_REFRESH_TOKEN_SECRET_KEY = process.env
  .USER_REFRESH_TOKEN_SECRET_KEY as string;

export const SYSTEM_ACCESS_TOKEN_SECRET_KEY = process.env
  .SYSTEM_ACCESS_TOKEN_SECRET_KEY as string;

export const SYSTEM_REFRESH_TOKEN_SECRET_KEY = process.env
  .SYSTEM_REFRESH_TOKEN_SECRET_KEY as string;

export const ACCESS_TOKEN_EXPIRES_IN = parseInt(
  process.env.ACCESS_TOKEN_EXPIRES_IN as string,
);
export const REFRESH_TOKEN_EXPIRES_IN = parseInt(
  process.env.REFRESH_TOKEN_EXPIRES_IN as string,
);

export const REDIS_URI = process.env.REDIS_URI as string;

export const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD;
export const EMAIL_APP = process.env.EMAIL_APP;

export const APPLICATION_NAME = process.env.APPLICATION_NAME;

export const CLIENT_IDS = process.env.CLIENT_IDS as string;

export const AWS_REGION = process.env.AWS_REGION as string;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME as string;
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID as string;
export const AWS_SECRET_ACCESS_KEY = process.env
  .AWS_SECRET_ACCESS_KEY as string;
export const AWS_EXPIRES_IN = parseInt(
  (process.env.AWS_EXPIRES_IN as string) || '120',
);
