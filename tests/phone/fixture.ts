import { test as base, expect } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/server/app';
import { openDatabase, seed, type KaiDatabase } from '../../src/server/db';
type Fixture = { codes:Map<string,string>; loginCodes:Map<string,string>; db:KaiDatabase; secret:string; downloadSecret:string; url:string };
export const test = base.extend<{}, {kai:Fixture}>({kai:[async ({},use) => {
  const db = openDatabase(); seed(db);const codes=new Map<string,string>(),loginCodes=new Map<string,string>();
  const secret = randomBytes(32).toString('hex'),downloadSecret=randomBytes(32).toString('hex');
  const server = createApp(db,{trustSpriteProxy:true,sendLogin:async(email,code)=>{loginCodes.set(email,code)},sendCode:async(email,code)=>{codes.set(email,code)},judgeSecret:secret,downloadSecret,secureCookies:false,videoUrl:process.env.VIDEO_URL}).listen(0,'127.0.0.1');
  await new Promise<void>(resolve => server.once('listening',resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try {await use({db,secret,downloadSecret,codes,loginCodes,url});} finally {await new Promise<void>(resolve => server.close(() => resolve()));db.close();}
},{scope:'worker',auto:true}],baseURL:async ({kai},use)=>{await use(kai.url);}});
export { expect };
