import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import BlogCoverUpload from '../src/components/BlogCoverUpload'
function App() {
 const [busy,setBusy] = useState(false), [url,setUrl] = useState('')
 return <><BlogCoverUpload disabled={busy} titleEn='' titleRu='' country='Maldives' destination='Dhaalu' activity='Diving' onBusy={setBusy} onUploaded={setUrl}/><output>{url}</output></>
}
createRoot(document.getElementById('root')!).render(<App/>)
