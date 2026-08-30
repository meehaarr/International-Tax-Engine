import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { calculateTrade, DEMO_INPUT } from './engine.js';

const port = Number(process.env.PORT || 3000);
const buckets = new Map();
const headers = {'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'"};
function allowed(ip) { const now=Date.now(), b=buckets.get(ip)??[]; const fresh=b.filter(t=>now-t<60000); fresh.push(now); buckets.set(ip,fresh); return fresh.length<=60; }
function json(res,status,data){res.writeHead(status,{...headers,'Content-Type':'application/json'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{
  const reference=`TRD-${new Date().toISOString().slice(0,10).replaceAll('-','')}-${crypto.randomUUID().slice(0,8).toUpperCase()}`;
  try {
    if(!allowed(req.socket.remoteAddress)){json(res,429,{error:'Request limit reached',reference});return;}
    if(req.url==='/api/health'&&req.method==='GET'){json(res,200,{status:'operational',services:{calculationEngine:'operational',demoData:'operational'}});return;}
    if(req.url==='/api/demo-analysis'&&req.method==='GET'){json(res,200,{input:DEMO_INPUT,result:calculateTrade(DEMO_INPUT)});return;}
    if(req.url==='/api/calculate'&&req.method==='POST'){
      if(!req.headers['content-type']?.startsWith('application/json')){json(res,415,{error:'Content-Type must be application/json',reference});return;}
      let body=''; for await(const chunk of req){body+=chunk;if(body.length>20_000)throw new Error('PAYLOAD_TOO_LARGE');}
      json(res,200,{result:calculateTrade(JSON.parse(body))});return;
    }
    const pathname=req.url==='/'?'/index.html':req.url.split('?')[0];
    const safe=normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    if(!['.html','.css','.js','.svg','.ico'].includes(extname(safe))){json(res,404,{error:'Not found',reference});return;}
    const data=await readFile(join(process.cwd(),'public',safe));
    const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
    res.writeHead(200,{...headers,'Content-Type':types[extname(safe)]??'application/octet-stream'});res.end(data);
  } catch(error){
    console.error(JSON.stringify({level:'error',reference,event:'request_failed',message:error.message}));
    if(error instanceof SyntaxError){json(res,400,{error:'Request body must be valid JSON',reference});return;}
    if(error instanceof TypeError||error instanceof RangeError){json(res,400,{error:'One or more financial inputs are invalid',reference});return;}
    if(error.message==='PAYLOAD_TOO_LARGE'){json(res,413,{error:'Request payload is too large',reference});return;}
    json(res,500,{error:'Something went wrong',reference});
  }
});
server.listen(port,()=>console.log(JSON.stringify({level:'info',event:'server_started',port})));
