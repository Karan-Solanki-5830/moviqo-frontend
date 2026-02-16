/**
 * Environment variable validation and configuration
 */

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const env = {
  apiUrl: getEnvVar('NEXT_PUBLIC_API_URL', 'http://localhost:5000/api'),
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
} as const;

// Validate required env vars on initialization
if (typeof window === 'undefined') {
  console.log('Environment variables validated');
  console.log(`  API URL: ${env.apiUrl}`);
  console.log(`  Environment: ${env.isDevelopment ? 'development' : 'production'}`);
}
