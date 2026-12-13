// Spielversion aus package.json und Build-Kennung, eingesetzt von Vite (siehe vite.config.ts).
declare const __GAME_VERSION__: string;
declare const __BUILD_ID__: string;
declare const __BUILD_TIME__: string;
export const GAME_VERSION: string = typeof __GAME_VERSION__ === 'string' ? __GAME_VERSION__ : '0.0.0-dev';
export const BUILD_ID: string = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev';
export const BUILD_TIME: string = typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : '';
