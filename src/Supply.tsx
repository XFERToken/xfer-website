import {useEffect, useState} from 'react';
type Supply = {total:string; reserve:string; circulating:string; blockNumber:string; asOf:string};
const format = (num:string) => {
  const [whole, fraction] = num.split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? '.'+fraction : '');
};
export default function Supply(){
  const [supply,setSupply]=useState<Supply|null>(null);
  const [status,setStatus]=useState('Loading on-chain supply…');
  useEffect(()=>{
    let stopped=false;
    let controller:AbortController|null=null;
    const update=async()=>{
      controller?.abort();
      controller=new AbortController();
      try{
        const response=await fetch('/api/tokenomics',{signal:controller.signal,cache:'no-store'});
        if(!response.ok) throw new Error('Unavailable');
        const data=await response.json() as Supply;
        if(![data.total,data.reserve,data.circulating].every(v=>typeof v==='string' && /^\d+(\.\d+)?$/.test(v))) throw new Error('Invalid');
        if(!stopped){setSupply(data);setStatus('Read from BNB Smart Chain');}
      }catch{
        if(!stopped){setSupply(null);setStatus('Live supply temporarily unavailable.');}
      }
    };
    void update();
    const timer=window.setInterval(update,60000);
    return ()=>{stopped=true;window.clearInterval(timer);controller?.abort();};
  },[]);
  const cards=[['Total supply',supply?.total,'total-supply'],['Project reserve',supply?.reserve,'reserve-supply'],['Estimated circulating supply',supply?.circulating,'circulating-supply']];
  return <section className="wrap supply-section" id="tokenomics">
    <div className="sectionhead"><div><label>BNB SMART CHAIN · XFER</label><h2>Tokenomics &amp;<br/><i>live supply.</i></h2></div><p>Read-only supply metrics in XFER. No wallet connection needed.</p></div>
    <div className="supply-grid">{cards.map(([label,value,route])=><article key={route}><small>{label}</small><strong>{value?format(value):'—'}</strong><span>XFER</span><a href={'/api/'+route} target="_blank" rel="noreferrer">Open API ↗</a></article>)}</div>
    <p role="status" className="supply-status">{status}{supply ? ' · Block '+supply.blockNumber+' · '+new Date(supply.asOf).toLocaleString():''}</p>
    <p className="supply-method">Estimated circulating supply excludes the disclosed project reserve wallet only. Other exclusions have not been independently verified. <a href="/api/tokenomics" target="_blank" rel="noreferrer">View JSON data ↗</a></p>
  </section>;
}
