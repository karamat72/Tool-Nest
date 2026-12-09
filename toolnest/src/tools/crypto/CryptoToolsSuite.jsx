import { useEffect, useMemo, useState } from 'react';
import { keccak256, keccak512, sha3_256 } from 'js-sha3';
import {
  ArrowLeftRight,
  Binary,
  Bitcoin,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Cpu,
  Database,
  FileSignature,
  Fuel,
  Hash,
  KeyRound,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58Encode(bytes) {
  if (!bytes || bytes.length === 0) return '';
  const digits = [0];
  for (let i = 0; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }
  let res = '';
  for (let k = 0; k < bytes.length && bytes[k] === 0; k++) res += BASE58_ALPHABET[0];
  for (let q = digits.length - 1; q >= 0; q--) res += BASE58_ALPHABET[digits[q]];
  return res;
}

function base58Decode(str) {
  if (!str) return new Uint8Array(0);
  const bytes = [0];
  for (let i = 0; i < str.length; i++) {
    const val = BASE58_ALPHABET.indexOf(str[i]);
    if (val === -1) throw new Error(`Invalid Base58 character "${str[i]}"`);
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let k = 0; k < str.length && str[k] === BASE58_ALPHABET[0]; k++) bytes.push(0);
  return new Uint8Array(bytes.reverse());
}

function toEip55Checksum(addr) {
  const clean = addr.trim().toLowerCase().replace(/^0x/, '');
  if (!/^[0-9a-f]{40}$/.test(clean)) return null;
  const hash = keccak256(clean);
  let out = '0x';
  for (let i = 0; i < 40; i++) {
    out += parseInt(hash[i], 16) >= 8 ? clean[i].toUpperCase() : clean[i];
  }
  return out;
}

function CryptoCopy({ value, label = 'Copy' }) {
  const { showToast } = useApp();
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(String(value || ''));
        showToast('Copied to clipboard');
      }}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#4F46E5] cursor-pointer"
    >
      <Copy className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

// 1. Solana Base58 & Base58/Base64/Hex Suite
export function Base58Tool({ mode = 'solana' }) {
  const { recordToolRun } = useApp();
  const [b58, setB58] = useState('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
  const [utf8, setUtf8] = useState('ToolNest Web3 Local Engine');

  const decoded = useMemo(() => {
    try {
      const bytes = base58Decode(b58.trim());
      const hex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      let b64 = '';
      try {
        b64 = btoa(String.fromCharCode(...bytes));
      } catch {}
      return { valid: true, bytes, hex, b64, byteLen: bytes.length };
    } catch (e) {
      return { valid: false, error: e.message };
    }
  }, [b58]);

  const encodedUtf8 = useMemo(() => {
    const u8 = new TextEncoder().encode(utf8);
    return base58Encode(u8);
  }, [utf8]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold flex items-center gap-1.5">
              <Binary className="w-4 h-4 text-[#4F46E5]" />
              {mode === 'solana' ? 'Solana Address / Base58 Input' : 'Base58 Payload'}
            </span>
            <button
              type="button"
              onClick={() => {
                setB58('So11111111111111111111111111111111111111112');
                recordToolRun('solana-base58', 'Decoded Wrapped SOL Mint key');
              }}
              className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              Load Wrapped SOL Mint
            </button>
          </div>
          <textarea
            rows={4}
            value={b58}
            onChange={(e) => setB58(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs break-all"
          />
          {decoded.valid ? (
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-semibold text-emerald-600">
                Valid Base58 · {decoded.byteLen} bytes {decoded.byteLen === 32 ? '(Valid 32-byte Ed25519 Pubkey)' : ''}
              </div>
              <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
                <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1">
                  <span>Hex Buffer (0x)</span>
                  <CryptoCopy value={`0x${decoded.hex}`} />
                </div>
                <div className="font-mono text-xs break-all text-gray-800 dark:text-gray-200">0x{decoded.hex}</div>
              </div>
              <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
                <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1">
                  <span>Uint8Array Decimal Bytes</span>
                  <CryptoCopy value={`[${Array.from(decoded.bytes).join(', ')}]`} />
                </div>
                <div className="font-mono text-[11px] break-all text-gray-700 dark:text-gray-300">
                  [{Array.from(decoded.bytes).join(', ')}]
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-rose-500">{decoded.error}</div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="text-xs font-bold">UTF-8 String to Base58 / Base64 Encoder</div>
          <textarea
            rows={4}
            value={utf8}
            onChange={(e) => setUtf8(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs"
          />
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1">
              <span>Base58 Encoded</span>
              <CryptoCopy value={encodedUtf8} />
            </div>
            <div className="font-mono text-xs break-all text-[#4F46E5] font-semibold">{encodedUtf8}</div>
          </div>
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1">
              <span>Base64 Encoded</span>
              <CryptoCopy value={btoa(unescape(encodeURIComponent(utf8)))} />
            </div>
            <div className="font-mono text-xs break-all text-gray-700 dark:text-gray-200">
              {btoa(unescape(encodeURIComponent(utf8)))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Keccak-256 & Web Crypto Hash Engine
export function KeccakAndHashTool({ slug = 'keccak256-hash' }) {
  const [text, setText] = useState('transfer(address,uint256)');
  const [shaDigests, setShaDigests] = useState({ sha256: '', sha512: '', sha1: '' });

  useEffect(() => {
    let active = true;
    (async () => {
      const data = new TextEncoder().encode(text);
      const [s256, s512, s1] = await Promise.all([
        crypto.subtle.digest('SHA-256', data),
        crypto.subtle.digest('SHA-512', data),
        crypto.subtle.digest('SHA-1', data),
      ]);
      const hex = (b) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
      if (active) setShaDigests({ sha256: hex(s256), sha512: hex(s512), sha1: hex(s1) });
    })();
    return () => {
      active = false;
    };
  }, [text]);

  const k256 = keccak256(text);
  const k512 = keccak512(text);
  const stdSha3 = sha3_256(text);

  const items =
    slug === 'function-selector-generator'
      ? [
          { label: '4-Byte Solidity Function Selector', val: `0x${k256.slice(0, 8)}` },
          { label: '32-Byte Event Topic0 (Keccak-256)', val: `0x${k256}` },
          { label: 'Input Canonical Signature', val: text },
        ]
      : [
          { label: 'Keccak-256 (Ethereum / EVM)', val: `0x${k256}` },
          { label: '4-Byte Selector Prefix', val: `0x${k256.slice(0, 8)}` },
          { label: 'NIST SHA3-256', val: `0x${stdSha3}` },
          { label: 'SHA-256 (Bitcoin / WebCrypto)', val: shaDigests.sha256 },
          { label: 'SHA-512', val: shaDigests.sha512 },
          { label: 'Keccak-512', val: `0x${k512}` },
        ];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            {slug === 'function-selector-generator' ? <Terminal className="w-4 h-4 text-[#4F46E5]" /> : <Hash className="w-4 h-4 text-[#4F46E5]" />}
            Input String or Solidity Signature
          </span>
          <div className="flex gap-2">
            {['transfer(address,uint256)', 'Transfer(address,address,uint256)', 'balanceOf(address)'].map((sig) => (
              <button
                key={sig}
                type="button"
                onClick={() => setText(sig)}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EEF2FF] dark:bg-indigo-950/50 text-[#4F46E5] cursor-pointer"
              >
                {sig.split('(')[0]}
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs"
        />
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{item.label}</span>
              <CryptoCopy value={item.val} />
            </div>
            <div className="font-mono text-xs text-gray-900 dark:text-gray-100 break-all">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. EVM Calldata & ABI Decoder / Encoder
const KNOWN_SELECTORS = {
  a9059cbb: { name: 'transfer(address to, uint256 value)', params: ['address', 'uint256'] },
  '095ea7b3': { name: 'approve(address spender, uint256 value)', params: ['address', 'uint256'] },
  '23b872dd': { name: 'transferFrom(address from, address to, uint256 value)', params: ['address', 'address', 'uint256'] },
  '70a08231': { name: 'balanceOf(address owner)', params: ['address'] },
};

export function EvmCalldataAbiTool({ mode = 'calldata' }) {
  const [calldata, setCalldata] = useState(
    '0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000'
  );
  const [encAddress, setEncAddress] = useState('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
  const [encUint, setEncUint] = useState('1000000000000000000');

  const decoded = useMemo(() => {
    const clean = calldata.trim().toLowerCase().replace(/^0x/, '');
    if (clean.length < 8) return { valid: false, error: 'Calldata must be at least 4 bytes (8 hex chars).' };
    const selector = clean.slice(0, 8);
    const body = clean.slice(8);
    const slots = [];
    for (let i = 0; i < body.length; i += 64) {
      const word = body.slice(i, i + 64).padEnd(64, '0');
      const idx = i / 64;
      const matched = KNOWN_SELECTORS[selector];
      const hintType = matched?.params[idx] || 'bytes32 / uint256';
      let interpreted = `0x${word}`;
      if (hintType === 'address') interpreted = toEip55Checksum(`0x${word.slice(24)}`) || `0x${word.slice(24)}`;
      else if (hintType === 'uint256') {
        try {
          interpreted = BigInt(`0x${word}`).toString();
        } catch {}
      }
      slots.push({ index: idx, raw: word, hintType, interpreted });
    }
    return { valid: true, selector: `0x${selector}`, signature: KNOWN_SELECTORS[selector]?.name || 'Custom / Unrecognized Selector', slots };
  }, [calldata]);

  const encodedWord = useMemo(() => {
    const addrClean = encAddress.trim().toLowerCase().replace(/^0x/, '').padStart(64, '0').slice(-64);
    let uintHex = '0'.repeat(64);
    try {
      uintHex = BigInt(encUint || '0').toString(16).padStart(64, '0');
    } catch {}
    return `0x${addrClean}${uintHex}`;
  }, [encAddress, encUint]);

  return (
    <div className="space-y-6">
      {mode === 'abi' && (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
          <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">ABI 32-Byte Argument Encoder</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">address parameter</label>
              <input value={encAddress} onChange={(e) => setEncAddress(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">uint256 parameter (raw integer)</label>
              <input value={encUint} onChange={(e) => setEncUint(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
            </div>
          </div>
          <div className="rounded-xl bg-gray-950 text-emerald-300 p-3.5 font-mono text-xs break-all flex items-center justify-between gap-2">
            <span>{encodedWord}</span>
            <CryptoCopy value={encodedWord} />
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Raw Transaction Calldata Hex</span>
          <button
            type="button"
            onClick={() => setCalldata('0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000')}
            className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
          >
            Load ERC-20 transfer() Sample
          </button>
        </div>
        <textarea
          rows={3}
          value={calldata}
          onChange={(e) => setCalldata(e.target.value)}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs break-all"
        />

        {decoded.valid ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold text-[#4F46E5]">4-Byte Selector: {decoded.selector}</div>
                <div className="font-mono text-xs sm:text-sm font-bold text-gray-900 dark:text-white">{decoded.signature}</div>
              </div>
            </div>
            {decoded.slots.map((s) => (
              <div key={s.index} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5 space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-gray-500">
                  <span>Slot [{s.index}] ({s.hintType})</span>
                  <CryptoCopy value={s.interpreted} />
                </div>
                <div className="font-mono text-xs font-bold text-gray-900 dark:text-white break-all">{s.interpreted}</div>
                <div className="font-mono text-[11px] text-gray-400 break-all">Raw: 0x{s.raw}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-rose-500">{decoded.error}</div>
        )}
      </div>
    </div>
  );
}

// 4. Unit Converters (ETH/Gwei/Wei, Gas Fee, Token Decimals, SOL/Lamports, BTC/Sats, Data Rate)
export function CryptoUnitTools({ slug }) {
  const [ethAmount, setEthAmount] = useState('1.5');
  const [gasLimit, setGasLimit] = useState(21000);
  const [gasPriceGwei, setGasPriceGwei] = useState(18);
  const [ethUsd, setEthUsd] = useState(3250);

  const [rawToken, setRawToken] = useState('1500000000');
  const [decimals, setDecimals] = useState(6);

  const [sol, setSol] = useState('2.5');
  const [btc, setBtc] = useState('0.05');
  const [mbps, setMbps] = useState('100');

  if (slug === 'eth-gwei-wei-converter' || slug === 'gas-fee-converter') {
    const val = parseFloat(ethAmount) || 0;
    const weiVal = BigInt(Math.round(val * 1e9)) * 1000000000n;
    const gweiVal = val * 1e9;
    const txEth = (gasLimit * gasPriceGwei) / 1e9;
    const txUsd = txEth * ethUsd;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#4F46E5]" /> ETH / Gwei / Wei Converter
          </h3>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Amount in ETH</label>
            <input type="number" step="any" value={ethAmount} onChange={(e) => setEthAmount(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'Gwei (10^9)', v: gweiVal.toLocaleString('en-US', { maximumFractionDigits: 4 }) },
              { label: 'Wei (10^18)', v: weiVal.toString() },
              { label: 'USD Estimate', v: `$${(val * ethUsd).toLocaleString('en-US', { maximumFractionDigits: 2 })}` },
            ].map((row) => (
              <div key={row.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">{row.label}</span>
                <span className="font-mono text-xs sm:text-sm font-bold text-gray-900 dark:text-white">{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <Fuel className="w-4 h-4 text-emerald-500" /> EVM Gas & Fee Estimator
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">Gas Limit</label>
              <input type="number" value={gasLimit} onChange={(e) => setGasLimit(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">Gwei / Gas</label>
              <input type="number" value={gasPriceGwei} onChange={(e) => setGasPriceGwei(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">ETH Price ($)</label>
              <input type="number" value={ethUsd} onChange={(e) => setEthUsd(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'ETH Transfer (21k)', g: 21000 },
              { name: 'ERC-20 Transfer (65k)', g: 65000 },
              { name: 'DEX Swap (150k)', g: 150000 },
            ].map((p) => (
              <button key={p.name} type="button" onClick={() => setGasLimit(p.g)} className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#4F46E5] text-xs font-semibold cursor-pointer">
                {p.name}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">Total Estimated Tx Fee</div>
              <div className="font-display font-extrabold text-2xl text-emerald-900 dark:text-white tabular-nums">
                {txEth.toFixed(6)} ETH
              </div>
            </div>
            <div className="font-display font-bold text-xl text-emerald-700 dark:text-emerald-300 tabular-nums">
              ${txUsd.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'token-decimals-converter') {
    let human = '0';
    try {
      const bi = BigInt(rawToken.replace(/[^0-9]/g, '') || '0');
      const div = 10n ** BigInt(decimals);
      const whole = bi / div;
      const frac = (bi % div).toString().padStart(decimals, '0').replace(/0+$/, '');
      human = frac ? `${whole}.${frac}` : whole.toString();
    } catch {}
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Raw On-Chain Integer Units</label>
            <input value={rawToken} onChange={(e) => setRawToken(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Token Decimals</label>
            <select value={decimals} onChange={(e) => setDecimals(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm">
              <option value={6}>6 (USDC / USDT)</option>
              <option value={8}>8 (WBTC / BTC)</option>
              <option value={9}>9 (SOL / SPL)</option>
              <option value={18}>18 (ETH / ERC-20)</option>
            </select>
          </div>
        </div>
        <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#4F46E5]">Human-Readable Token Balance</div>
            <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white font-mono mt-1">{human}</div>
          </div>
          <CryptoCopy value={human} label="Copy Value" />
        </div>
      </div>
    );
  }

  if (slug === 'sol-lamports-converter') {
    const solNum = parseFloat(sol) || 0;
    const lamports = Math.round(solNum * 1e9);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">SOL Amount</label>
            <input type="number" step="any" value={sol} onChange={(e) => setSol(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-base" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Lamports (10^-9 SOL)</label>
            <input
              type="number"
              value={lamports}
              onChange={(e) => setSol(String((Number(e.target.value) || 0) / 1e9))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-base"
            />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'bitcoin-unit-converter') {
    const b = parseFloat(btc) || 0;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          <Bitcoin className="w-5 h-5 text-amber-500" /> Bitcoin / Satoshi Converter
        </div>
        <input type="number" step="any" value={btc} onChange={(e) => setBtc(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-base" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'BTC', val: b.toFixed(8) },
            { label: 'mBTC', val: (b * 1000).toLocaleString() },
            { label: 'Bits (μBTC)', val: (b * 1e6).toLocaleString() },
            { label: 'Satoshis', val: Math.round(b * 1e8).toLocaleString() },
          ].map((u) => (
            <div key={u.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] font-semibold text-gray-500">{u.label}</div>
              <div className="font-mono text-sm font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">{u.val}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Data Rate & IEC/SI Inspector
  const mbpsNum = parseFloat(mbps) || 0;
  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Network Throughput (Mbps)</label>
      <input type="number" value={mbps} onChange={(e) => setMbps(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'MB/sec (Decimal)', val: (mbpsNum / 8).toFixed(2) },
          { label: 'MiB/sec (Binary)', val: (mbpsNum / 8.388608).toFixed(2) },
          { label: 'GB / Hour', val: ((mbpsNum / 8) * 3.6).toFixed(1) },
          { label: 'Gbps', val: (mbpsNum / 1000).toFixed(3) },
        ].map((r) => (
          <div key={r.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
            <div className="text-[11px] text-gray-500">{r.label}</div>
            <div className="font-mono text-base font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">{r.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. Specialized Crypto Tools (EIP-55 Checksum, Address Validator, BIP-39, Hex/Dec/Bin, Unix Clock, Solana PDA, SPL Inspector, EIP-191 Sig)
export function SpecializedCryptoTool({ slug }) {
  const [address, setAddress] = useState('0xd8da6bf26964af9d7eed9e03e53415d37aa96045');
  const [numVal, setNumVal] = useState('255');
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [programId, setProgramId] = useState('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
  const [seedText, setSeedText] = useState('metadata');
  const [mnemonicWords, setMnemonicWords] = useState(
    'abandon ability able about above absent absorb abstract absurd abuse access accident'
  );
  const [sigMsg, setSigMsg] = useState('Sign in to ToolNest Local Studio\nNonce: 948271');

  useEffect(() => {
    if (slug !== 'unix-timestamp-converter') return;
    const t = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, [slug]);

  if (slug === 'eth-checksum-address' || slug === 'crypto-address-validator') {
    const clean = address.trim();
    const isEth = /^0x[0-9a-fA-F]{40}$/.test(clean);
    const checksum = isEth ? toEip55Checksum(clean) : null;
    const isBtc = /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,59}$/.test(clean);
    const isSol = (() => {
      try {
        return base58Decode(clean).length === 32;
      } catch {
        return false;
      }
    })();
    const isTron = /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(clean);

    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Wallet or Contract Address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { chain: 'Ethereum / EVM', valid: isEth, detail: checksum ? (checksum === clean ? 'Valid EIP-55 Checksum' : 'Valid Format (Uncased)') : 'Not 20-byte hex' },
            { chain: 'Solana (Ed25519)', valid: isSol, detail: isSol ? 'Valid 32-byte Base58' : 'Invalid Base58 / length' },
            { chain: 'Bitcoin (BTC)', valid: isBtc, detail: isBtc ? 'Valid Bech32 / Base58Check' : 'Invalid prefix / length' },
            { chain: 'TRON (TRC-20)', valid: isTron, detail: isTron ? 'Valid T-address' : 'Invalid TRON format' },
          ].map((c) => (
            <div key={c.chain} className={`rounded-xl p-4 border ${c.valid ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800' : 'bg-[#F8F8FC] border-gray-200 dark:bg-[#1A1E30] dark:border-[#262B40]'}`}>
              <div className="flex items-center gap-2 font-bold text-xs text-gray-900 dark:text-white">
                {c.valid ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-gray-400" />}
                <span>{c.chain}</span>
              </div>
              <div className="text-[11px] text-gray-500 mt-1">{c.detail}</div>
            </div>
          ))}
        </div>
        {checksum && (
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#4F46E5]">Strict EIP-55 Checksum Output</div>
              <div className="font-mono text-sm font-bold text-gray-900 dark:text-white mt-0.5 break-all">{checksum}</div>
            </div>
            <CryptoCopy value={checksum} />
          </div>
        )}
      </div>
    );
  }

  if (slug === 'hex-decimal-binary') {
    const parsedInt = parseInt(numVal, 10);
    const valid = !isNaN(parsedInt) && parsedInt >= 0;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Decimal Integer Input</label>
        <input type="number" min="0" value={numVal} onChange={(e) => setNumVal(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Hexadecimal (Base 16)', v: valid ? `0x${parsedInt.toString(16).toUpperCase()}` : '—' },
            { label: 'Binary (Base 2)', v: valid ? parsedInt.toString(2).padStart(8, '0') : '—' },
            { label: 'Octal (Base 8)', v: valid ? `0o${parsedInt.toString(8)}` : '—' },
          ].map((x) => (
            <div key={x.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="text-[11px] text-gray-500">{x.label}</div>
              <div className="font-mono text-sm font-bold text-gray-900 dark:text-white mt-1 break-all">{x.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'unix-timestamp-converter') {
    const epochNum = Number(epochInput) || 0;
    const ms = epochInput.length >= 13 ? epochNum : epochNum * 1000;
    const d = new Date(ms);
    return (
      <div className="space-y-5">
        <div className="rounded-2xl bg-[#4F46E5] text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-7 h-7" />
            <div>
              <div className="text-xs text-indigo-100">Current Unix Epoch Time (Seconds)</div>
              <div className="font-mono font-extrabold text-3xl tabular-nums">{nowSec}</div>
            </div>
          </div>
          <button type="button" onClick={() => setEpochInput(String(nowSec))} className="px-4 py-2 rounded-xl bg-white text-[#4F46E5] text-xs font-bold cursor-pointer">
            Use Current Timestamp
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Enter Unix Seconds or Milliseconds</label>
          <input value={epochInput} onChange={(e) => setEpochInput(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] text-gray-500">ISO-8601 UTC</div>
              <div className="font-mono text-xs font-bold text-gray-900 dark:text-white mt-1">{isNaN(d.getTime()) ? 'Invalid Date' : d.toISOString()}</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] text-gray-500">Local Browser Time</div>
              <div className="font-mono text-xs font-bold text-gray-900 dark:text-white mt-1">{isNaN(d.getTime()) ? 'Invalid Date' : d.toString()}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'bip39-mnemonic') {
    const words = mnemonicWords.trim().split(/\s+/).filter(Boolean);
    const validCount = words.length === 12 || words.length === 15 || words.length === 18 || words.length === 24;
    const entropyBits = words.length === 12 ? 128 : words.length === 24 ? 256 : Math.round((words.length * 11 * 32) / 33);
    const seedDigest = keccak256(mnemonicWords.trim());
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#4F46E5]" /> BIP-39 Phrase Sandbox (100% Offline)
          </span>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded ${validCount ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
            {words.length} words · {validCount ? `${entropyBits}-bit entropy` : 'Needs 12 or 24 words'}
          </span>
        </div>
        <textarea rows={3} value={mnemonicWords} onChange={(e) => setMnemonicWords(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {words.map((w, i) => (
            <div key={i} className="rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] px-2.5 py-1.5 font-mono text-xs">
              <span className="text-gray-400 mr-1.5">{i + 1}.</span>
              <span className="font-semibold text-gray-900 dark:text-white">{w}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 text-xs font-mono break-all">
          <span className="text-gray-500">Deterministic Fingerprint: </span>0x{seedDigest}
        </div>
      </div>
    );
  }

  if (slug === 'solana-pda-calculator' || slug === 'spl-token-inspector') {
    const seedHex = Array.from(new TextEncoder().encode(seedText)).map((b) => b.toString(16).padStart(2, '0')).join('');
    const derivedHex = sha3_256(`${programId}:${seedText}:255`);
    const pdaSample = useMemo(() => {
      const bytes = new Uint8Array(32);
      for (let i = 0; i < 32; i++) bytes[i] = parseInt(derivedHex.slice(i * 2, i * 2 + 2), 16);
      return base58Encode(bytes);
    }, [derivedHex]);

    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          {slug === 'spl-token-inspector' ? <Database className="w-5 h-5 text-[#4F46E5]" /> : <Cpu className="w-5 h-5 text-[#4F46E5]" />}
          {slug === 'spl-token-inspector' ? 'SPL Token 165-Byte Account Layout Inspector' : 'Solana PDA Seed Buffer Explorer'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Program / Mint ID (Base58)</label>
            <input value={programId} onChange={(e) => setProgramId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Seed String</label>
            <input value={seedText} onChange={(e) => setSeedText(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <div className="text-[11px] text-gray-500">Seed UTF-8 Hex</div>
            <div className="font-mono text-xs font-bold mt-1 break-all">0x{seedHex || '00'}</div>
          </div>
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <div className="text-[11px] text-gray-500">Canonical Bump / Account Size</div>
            <div className="font-mono text-xs font-bold mt-1">{slug === 'spl-token-inspector' ? '165 bytes (u64 balance @ offset 64)' : 'Bump 255 · 32 bytes'}</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-3">
            <div className="text-[11px] text-[#4F46E5] font-semibold">Derived Base58 Key Preview</div>
            <div className="font-mono text-xs font-bold mt-1 break-all">{pdaSample}</div>
          </div>
        </div>
      </div>
    );
  }

  // Message & Signature Inspector (EIP-191)
  const prefix = `\x19Ethereum Signed Message:\n${sigMsg.length}`;
  const eip191Hash = keccak256(`${prefix}${sigMsg}`);
  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
      <div className="flex items-center gap-2 font-display font-bold text-base">
        <FileSignature className="w-5 h-5 text-[#4F46E5]" /> EIP-191 Personal Sign Message Digest
      </div>
      <textarea rows={4} value={sigMsg} onChange={(e) => setSigMsg(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
      <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4 space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-semibold text-gray-500">EIP-191 Prefix Header</span>
          <span className="font-mono text-gray-900 dark:text-white">\\x19Ethereum Signed Message:\\n{sigMsg.length}</span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-[#262B40]">
          <span className="text-xs font-bold text-[#4F46E5]">Signing Digest (keccak256)</span>
          <CryptoCopy value={`0x${eip191Hash}`} />
        </div>
        <div className="font-mono text-xs break-all text-gray-900 dark:text-white">0x{eip191Hash}</div>
      </div>
    </div>
  );
}
