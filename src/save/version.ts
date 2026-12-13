// Spielversion aus package.json, eingesetzt von Vite (siehe vite.config.ts).
declare const __GAME_VERSION__: string;
export const GAME_VERSION: string = typeof __GAME_VERSION__ === 'string' ? __GAME_VERSION__ : '0.0.0-dev';
