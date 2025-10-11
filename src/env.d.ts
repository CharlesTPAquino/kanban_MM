/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

// Configuração de tipos para ambiente Astro
declare namespace App {
  interface Locals {
    user?: {
      id: string;
      name: string;
      email: string;
    };
  }
}

// Configuração de encoding global
declare global {
  interface Window {
    ENV: {
      NODE_ENV: string;
      PUBLIC_API_URL: string;
      PUBLIC_APP_VERSION: string;
    };
  }
}

export {};
