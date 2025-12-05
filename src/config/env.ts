import dotenv from 'dotenv';

dotenv.config();

export const env = {
    DATABASE_URL: process.env.DATABASE_URL || '',
    PORT: parseInt(process.env.PORT || '3000', 10),
    NODE_ENV: process.env.NODE_ENV || 'development',
    JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
};

// Validate required environment variables
if (!env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required in environment variables');
}

if (!env.JWT_SECRET || env.JWT_SECRET === 'your-secret-key') {
    console.warn('⚠️  WARNING: Using default JWT_SECRET. Please set a secure secret in production!');
}
