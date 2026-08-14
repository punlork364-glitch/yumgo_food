declare global {
  interface ImportMetaEnv {
    VITE_API_URL: string;
  }
  interface ImportMeta {
    env: ImportMetaEnv;
  }
}

// Export the base URL for use in the application
export const API_BASE_URL = (import.meta.env as ImportMetaEnv).VITE_API_URL;

