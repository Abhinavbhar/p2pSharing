import { useState } from "react"

export default function PeerSharing() {
    const [id,updateId]=useState<String>("")
     const randomUUID= crypto.randomUUID()
    updateId(randomUUID)

    
    
    
    
    
    
  return (
    <div>PeerSharing</div>
  )
}
