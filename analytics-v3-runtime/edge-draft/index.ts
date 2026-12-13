// DESIGN DRAFT outside supabase/functions: NOT deployable until Deno bundling and network tests.
// No service_role, default DB URL, admin password, or user-supplied SQL is used.
import pg from 'npm:pg@8.23.1';
import adapter from '../../muse-analytics-v3-connection.cjs';
import {createEdgeFixtureHandler} from './handler.mjs';
const ref='yswmkrviuwzoanovlrqf';
const enabled=()=>Deno.env.get('SUPABASE_URL')==='https://'+ref+'.supabase.co'&&
 Deno.env.get('SIE_CPC_ANALYTICS_EDGE_FIXTURE_ENABLED')==='true'&&Deno.env.get('NODE_TLS_REJECT_UNAUTHORIZED')!=='0';
const handler=createEdgeFixtureHandler({
 enabled,
 readCredentials:()=>Deno.env.get('SIE_CPC_MUSE_V3_EDGE_CREDENTIALS'),
 async readFixture(){
  if(!enabled())throw Error('CONFIG_REJECTED');
  const env={
   SIE_CPC_ANALYTICS_MODE:'homologation',
   SIE_CPC_ANALYTICS_HOMOLOGATION_REF:ref,
   SUPABASE_URL:'https://'+ref+'.supabase.co',
   SIE_CPC_ANALYTICS_READER_PASSWORD:Deno.env.get('SIE_CPC_ANALYTICS_READER_PASSWORD'),
   SIE_CPC_ANALYTICS_DB_CA_PEM:Deno.env.get('SIE_CPC_ANALYTICS_DB_CA_PEM')
  };
  const reader=adapter.createFixtureOnlyReader({Pool:pg.Pool,env});
  try{return await reader.readFixture()}finally{await reader.close()}
 }
});
Deno.serve(handler);
