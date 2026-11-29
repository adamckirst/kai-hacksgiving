import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'tests/phone', workers:1, use:{viewport:{width:375,height:812}}});
