import { createAuthClient } from '@neon/auth';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
if (!authUrl) throw new Error('VITE_NEON_AUTH_URL is missing. Configure Neon Auth for this app.');

export const authClient = createAuthClient(authUrl);
