// Exportación del piloto. La animación de reposo usa la misma pieza que la pose quieta.
const {raiz}=require('./taller')
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
;(async()=>{
 const browser=await require('puppeteer-core').launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio']})
 try {
  const page=await browser.newPage()
  for (const [nombre,alto] of [['reposo',638],['uy',391],['dale',391]]){
   const entrada=fs.readFileSync(path.join(raiz,'arte/kapi/'+nombre+'.webp')).toString('base64')
   const png=await page.evaluate(async (url,h)=>{
    const a=new Image();a.src='data:image/webp;base64,'+url;await a.decode()
    const c=document.createElement('canvas');c.width=a.width;c.height=h
    const ctx=c.getContext('2d');ctx.drawImage(a,0,0)
    const im=ctx.getImageData(0,0,c.width,h)
    for(let i=3;i<im.data.length;i+=4)if(im.data[i]<=34)im.data[i]=0
    ctx.putImageData(im,0,0)
    return c.toDataURL().split(',')[1]
   },entrada,alto)
   const out=path.join(raiz,'modulos/recursos-1g-m01/img/pie-'+nombre+'.webp')
   execFileSync('cwebp',['-quiet','-m','6','-q','84','-o',out,'--','-'],{input:Buffer.from(png,'base64')})
   console.log(nombre,fs.statSync(out).size)
  }
 }finally{await browser.close()}
})()
