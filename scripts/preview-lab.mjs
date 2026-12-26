/** Local development only. Start loopback-only Vite + isolated SQLite demo. */
import {spawn} from 'node:child_process';
const run=(args,env={})=>spawn(process.execPath,args,{stdio:'inherit',env:{...process.env,...env}});
const api=run(['sandbox/inventory-server.mjs']);
const ui=run(['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],{VITE_PORTFOLIO_LAB:'1'});
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;for(const p of [api,ui])if(!p.killed)p.kill();process.exitCode=code;}
for(const p of [api,ui]){p.on('exit',code=>stop(code??0));p.on('error',()=>stop(1))}
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
