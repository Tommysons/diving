import { NextResponse } from 'next/server'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'
import { diveSites } from '@/lib/data/diveSites'
import { publishedMaldivesGuideSites } from '@/lib/data/maldivesGuides'
export const dynamic='force-dynamic'
export async function GET(){
 if(!await requireAdmin())return NextResponse.json({error:'Forbidden'},{status:403})
 try{
 const db=await bookingDb()
 const drafts=await db.collection('cms_drafts').find({kind:{$in:['country','destination','activity','dive-site','location']}}).limit(1000).toArray()
 const countries=['Maldives','Thailand',...drafts.filter(x=>x.kind==='country').map(x=>String(x.titleEn))]
 const destinations=[{country:'Maldives',name:'Dhaalu Atoll'},{country:'Maldives',name:'South Ari Atoll'},{country:'Thailand',name:'Koh Tao'},...drafts.filter(x=>x.kind==='destination').map(x=>({country:String(x.country||''),name:String(x.titleEn)}))]
 const activities=[{name:'Scuba diving',locationLabel:'Dive site'},{name:'Snorkeling',locationLabel:'Snorkeling site'},...drafts.filter(x=>x.kind==='activity').map(x=>({name:String(x.titleEn),locationLabel:String(x.locationLabel||'Location')}))]
 const locations=[...publishedMaldivesGuideSites.map(x=>({country:'Maldives',destination:'Dhaalu Atoll',activity:'Scuba diving',name:x.name,slug:x.slug})),...diveSites.map(x=>({country:'Thailand',destination:'Koh Tao',activity:'Scuba diving',name:x.name,slug:x.slug})),...drafts.filter(x=>x.kind==='location'||x.kind==='dive-site').map(x=>({country:String(x.country||''),destination:String(x.destination||''),activity:String(x.activity||(x.kind==='dive-site'?'Scuba diving':'')),name:String(x.titleEn),slug:String(x.slug)}))]
 return NextResponse.json({countries,destinations,activities,locations},{headers:{'Cache-Control':'no-store'}})
 }catch{return NextResponse.json({error:'Unable to load classification options'},{status:503})}
}
