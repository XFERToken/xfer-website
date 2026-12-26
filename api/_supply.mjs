// Read-only BNB Smart Chain calls. No wallet key is required.
const TOKEN = '0x623b5aa66205aa48525a29c108f305f32fef7b0d';
const RESERVE = '0x222a68c0eaec3529b48960abfd818297da9a0a04';
const RPC = process.env.BSC_RPC_URL || 'https://bsc-dataseed.bnbchain.org';
const UNIT = 1000000n;

async function rpc(method, params) {
  const response = await fetch(RPC, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({jsonrpc:'2.0', id:1, method, params}),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('RPC unavailable');
  const data = await response.json();
  if (data.error || typeof data.result !== 'string' || !/^0x[0-9a-f]+$/i.test(data.result)) {
    throw new Error('Invalid RPC response');
  }
  return data.result;
}
function format(value) {
  const integer = value / UNIT;
  const fraction = (value % UNIT).toString().padStart(6,'0').replace(/0+$/,'');
  return integer.toString() + (fraction ? '.' + fraction : '');
}
export async function getSupply() {
  const chain = await rpc('eth_chainId', []);
  if (BigInt(chain) !== 56n) throw new Error('Wrong chain');
  const block = await rpc('eth_blockNumber', []);
  const call = data => rpc('eth_call', [{to:TOKEN, data}, block]);
  const [totalHex, reserveHex, decimalsHex] = await Promise.all([
    call('0x18160ddd'),
    call('0x70a08231' + RESERVE.slice(2).padStart(64,'0')),
    call('0x313ce567')
  ]);
  if (BigInt(decimalsHex) !== 6n) throw new Error('Unexpected decimals');
  const total = BigInt(totalHex), reserve = BigInt(reserveHex);
  if (reserve > total) throw new Error('Invalid reserve balance');
  return {
    total: format(total), reserve: format(reserve), circulating: format(total-reserve),
    decimals: 6, chainId: 56, blockNumber: BigInt(block).toString(),
    token: TOKEN, reserveWallet: RESERVE, asOf: new Date().toISOString(),
    methodology: 'Estimated circulating supply = total supply minus the project-identified reserve wallet. Other exclusions are not independently verified.'
  };
}
export function supplyHandler(field) {
  return async function GET() {
    try {
      const supply = await getSupply();
      const json = field === 'all';
      return new Response(json ? JSON.stringify(supply) : supply[field], {
        headers: {
          'Content-Type': json ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=30, s-maxage=60',
          'Access-Control-Allow-Origin': '*'
        }
      });
    } catch {
      return new Response('Supply temporarily unavailable', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'}
      });
    }
  };
}
