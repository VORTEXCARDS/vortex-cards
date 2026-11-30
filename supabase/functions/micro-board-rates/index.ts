import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}
const assets: Record<string,string> = {
  USDT:"tether", USDC:"usd-coin", BTC:"bitcoin", ETH:"ethereum",
  TON:"the-open-network", TRX:"tron", BNB:"binancecoin", SOL:"solana",
  LTC:"litecoin", DOGE:"dogecoin", XRP:"ripple"
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors })
  if (req.method !== "POST") return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers:{...cors,"Content-Type":"application/json"}})
  try {
    const url = Deno.env.get("SUPABASE_URL")
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    if (!url || !serviceKey) throw new Error("Missing Supabase service environment")
    const admin = createClient(url,serviceKey,{auth:{persistSession:false}})
    const {data:cached,error:cacheError}=await admin.from("micro_board_asset_rates").select("asset_code,price_usd,updated_at")
    if (!cacheError && cached?.length===Object.keys(assets).length) {
      const newest=Math.min(...cached.map((r:any)=>new Date(r.updated_at).getTime()))
      if(Date.now()-newest<45_000) {
        return new Response(JSON.stringify({rates:Object.fromEntries(cached.map((r:any)=>[r.asset_code,Number(r.price_usd)])),updated_at:new Date(newest).toISOString()}),{headers:{...cors,"Content-Type":"application/json"}})
      }
    }
    const ids=Object.values(assets).join(",")
    const response=await fetch("https://api.coingecko.com/api/v3/simple/price?ids="+encodeURIComponent(ids)+"&vs_currencies=usd",{headers:{"Accept":"application/json"}})
    if(!response.ok) throw new Error("Quote provider returned HTTP "+response.status)
    const payload=await response.json()
    const now=new Date().toISOString()
    const rows=Object.entries(assets).map(([asset_code,id])=>{
      const price=Number(payload?.[id]?.usd)
      if(!Number.isFinite(price)||price<=0)throw new Error("Missing quote for "+asset_code)
      return {asset_code,price_usd:price,source:"CoinGecko",updated_at:now}
    })
    const {error:writeError}=await admin.from("micro_board_asset_rates").upsert(rows,{onConflict:"asset_code"})
    if(writeError)throw writeError
    return new Response(JSON.stringify({rates:Object.fromEntries(rows.map(r=>[r.asset_code,r.price_usd])),updated_at:now}),{headers:{...cors,"Content-Type":"application/json"}})
  } catch(error) {
    return new Response(JSON.stringify({error:error instanceof Error?error.message:"Unable to update quotes"}),{status:503,headers:{...cors,"Content-Type":"application/json"}})
  }
})
