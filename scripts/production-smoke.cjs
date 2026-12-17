process.env.NODE_ENV='production'
require('@next/env').loadEnvConfig(process.cwd(),false)
const next=require('next'),http=require('node:http')
const app=next({dev:false,hostname:'127.0.0.1'})
;(async()=>{
console.log('SMTP configured',!!(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS),'HTTPS app URL',process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://'))
await app.prepare()
const server=http.createServer(app.getRequestHandler())
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const checks=[
['/',200],['/rooms',200],['/login',200],['/forgot-password',200],['/reset-password',200],['/dashboard',307],['/booking/confirmation',307],['/admin',307],['/api/v1/admin/customers',401],['/api/v1/auth/me',401],['/api/v1/upload/image',401,'POST'],['/api/v1/rooms',401,'POST'],['/api/v1/bookings/test/cancel',401,'POST'],['/api/v1/payments/quote',401],['/booking/payment/result',307],['/api/v1/payments/initiate',401,'POST'],['/api/v1/payments/webhook',401,'POST'],['/api/v1/rooms/availability?checkIn=2028-02-31&checkOut=2028-03-05',400],['/api/v1/rooms/availability?checkIn=2028-02-01&checkOut=2028-02-03&guests=999',200]]
let failed=0
for(const [path,expected,method='GET'] of checks){
 const r=await fetch(base+path,{method,redirect:'manual',signal:AbortSignal.timeout(20000)})
 const body=await r.text()
 const pass=r.status===expected && (expected!==307||r.headers.get('location')?.includes('/login')) && (!path.includes('guests=999')||JSON.parse(body).data.available===false)
 console.log(pass?'PASS':'FAIL',path,r.status);if(!pass)failed++
}
server.close();await app.close();process.exit(failed?1:0)
})().catch(e=>{console.error(e.name,e.code);process.exit(1)})
