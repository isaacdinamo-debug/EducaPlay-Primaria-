// Dibujos del piloto 207. Node + puppeteer-core + Chrome + cwebp. Sin conexión.
const fs=require('fs'), path=require('path'), {execFileSync}=require('child_process')
const raiz=path.resolve(__dirname,'../../..')
const cafe='#3d2112', tinta='#352315', nada='none', blanco='#fffdf7'
const p=(d,f=nada,w=0,c=tinta)=>`<path d="${d}" fill="${f}" stroke="${w?c:nada}" stroke-width="${w}"/>`
const e=(x,y,a,b,f,w=0,c=tinta,r=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${w?c:nada}" stroke-width="${w}" transform="rotate(${r} ${x} ${y})"/>`
const g=(x,y,s,svg,sy=s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})">${svg}</g>`
const ojo=(x,y,s,dx=3,dy=3)=>g(x,y,s,e(0,0,18,21,blanco,2.3)+e(dx,dy,13.6,16,tinta)+e(dx-4,dy-6.6,4.6,5,blanco)+e(dx+3,dy,1.2,1.2,blanco))
async function exportar(lista){
 const b=await require('puppeteer-core').launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio']})
 try{
 const page=await b.newPage()
 page.on('console',m=>console.error(m.text()))
 for(const [nombre,w,h,svg,escala=1,q=89] of lista){
 const xml=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*escala*2}" height="${h*escala*2}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`
 const png=await page.evaluate(async xml=>{
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode()
 const cv=document.createElement('canvas');cv.width=img.width/2;cv.height=img.height/2
 const ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,cv.width,cv.height)
 return cv.toDataURL().split(',')[1]
 },xml)
 const out=path.resolve(raiz,nombre+'.webp')
 execFileSync('cwebp',['-quiet','-m','6','-q',String(q),'-o',out,'--','-'],{input:Buffer.from(png,'base64')})
 console.log(path.basename(out),fs.statSync(out).size)
 }
 }finally{await b.close()}
}
module.exports={raiz,cafe,tinta,nada,blanco,p,e,g,ojo,exportar}
