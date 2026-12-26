import {neon} from '@neondatabase/serverless';
import {makePublicHandler} from '../sandbox/public-handler.mjs';
export async function POST(request){
 const env=process.env;
 const origins=env.VERCEL_ENV==='production'?['https://kanageshwaran.vercel.app']:[env.VERCEL_URL?'https://'+env.VERCEL_URL:''];
 let sql;
 try{
 const conn=new URL(env.PORTFOLIO_LAB_DATABASE_URL||'');
 // Dedicated Neon runtime role and pooler; do not accept any portfolio/Supabase DB URL.
 if(conn.protocol==='postgresql:'&&conn.pathname==='/portfolio_lab'&&decodeURIComponent(conn.username)==='portfolio_lab_runtime'&&conn.hostname.endsWith('.neon.tech')&&conn.hostname.includes('-pooler')&&conn.searchParams.get('sslmode')==='require')
   sql=neon(conn.toString(),{fetchOptions:{signal:AbortSignal.timeout(7000)}});
 }catch{}
 const execute=sql?async params=>{
   const rows=await sql.query('select portfolio_lab.perform($1::text,$2::text,$3::text,$4::text,$5::text,$6::int,$7::uuid) as result',params);
   return rows[0]?.result;
 }:null;
 return makePublicHandler({enabled:env.VERCEL==='1'&&env.PORTFOLIO_LAB_ENABLED==='1',origins,ipSecret:env.PORTFOLIO_LAB_IP_SECRET,execute})(request);
}
