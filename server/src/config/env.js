import 'dotenv/config';

const required = ['COGNODB_URI', 'COGNODB_PASSWORD'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT || 4000),
  uri: process.env.COGNODB_URI,
  user: process.env.COGNODB_USER || 'cognodb',
  password: process.env.COGNODB_PASSWORD,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
};
