interface ImportMetaEnv {
  VITE_API_URL: string;
  // add other env vars as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

export {};
