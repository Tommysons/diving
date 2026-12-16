export async function optimizeImage(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024)throw Error('Choose a JPEG, PNG or WebP image under 25 MB.')
 const image=await createImageBitmap(file)
 try{
 const ratio=Math.min(1,1920/Math.max(image.width,image.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio))
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing unavailable')
 ctx.drawImage(image,0,0,canvas.width,canvas.height)
 for(const quality of [.8,.7,.6,.5]){
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',quality))
 if(blob?.type==='image/webp'&&blob.size<=2*1024*1024)return blob
 }
 throw Error('Unable to compress image below 2 MB.')
 }finally{image.close()}
}
