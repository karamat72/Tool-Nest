import { useMemo, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  BadgeDollarSign,
  BarChart3,
  CalendarHeart,
  CalendarRange,
  ClipboardList,
  Clock4,
  Download,
  FileSignature,
  Flame,
  Globe,
  HeartPulse,
  Landmark,
  LineChart,
  Percent,
  PiggyBank,
  Plus,
  Receipt,
  ReceiptText,
  Scale,
  Tag,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadBytes, downloadText } from '../../utils/pdfUtils';

// =================== 1. EMI / LOAN CALCULATOR ===================
export function EmiLoanCalculatorTool() {
  const [principal, setPrincipal] = useState(250000);
  const [rate, setRate] = useState(6.25);
  const [years, setYears] = useState(20);

  const r = rate / 12 / 100;
  const n = years * 12;
  const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPay = emi * n;
  const totalInterest = totalPay - principal;
  const interestPct = totalPay > 0 ? Math.round((totalInterest / totalPay) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          <Landmark className="w-5 h-5 text-[#4F46E5]" /> Loan Parameters
        </div>
        {[
          { label: 'Loan Principal ($)', val: principal, set: setPrincipal, min: 5000, max: 2000000, step: 5000, disp: `$${principal.toLocaleString()}` },
          { label: 'Annual Interest Rate (%)', val: rate, set: setRate, min: 0.5, max: 20, step: 0.1, disp: `${rate}%` },
          { label: 'Tenure (Years)', val: years, set: setYears, min: 1, max: 40, step: 1, disp: `${years} yrs (${n} mos)` },
        ].map((f) => (
          <div key={f.label}>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span>{f.label}</span>
              <span className="text-[#4F46E5] font-bold tabular-nums">{f.disp}</span>
            </div>
            <input type="range" min={f.min} max={f.max} step={f.step} value={f.val} onChange={(e) => f.set(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="rounded-2xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-5">
          <div className="text-xs font-semibold text-[#4F46E5]">Estimated Monthly EMI</div>
          <div className="font-display font-extrabold text-4xl text-gray-900 dark:text-white tabular-nums mt-1">
            ${Math.round(emi).toLocaleString()}
            <span className="text-sm font-normal text-gray-500">/mo</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Principal', val: `$${principal.toLocaleString()}` },
            { label: 'Total Interest', val: `$${Math.round(totalInterest).toLocaleString()}` },
            { label: 'Total Payment', val: `$${Math.round(totalPay).toLocaleString()}` },
          ].map((x) => (
            <div key={x.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
              <div className="text-[11px] text-gray-500">{x.label}</div>
              <div className="font-display font-bold text-sm text-gray-900 dark:text-white tabular-nums mt-0.5">{x.val}</div>
            </div>
          ))}
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span>Principal vs Interest Ratio</span>
            <span className="tabular-nums">{100 - interestPct}% / {interestPct}%</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden flex bg-gray-100 dark:bg-[#1A1E30]">
            <div className="bg-[#4F46E5] h-full" style={{ width: `${100 - interestPct}%` }} />
            <div className="bg-emerald-500 h-full" style={{ width: `${interestPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// =================== 2. TIME ZONE CONVERTER ===================
const WORLD_CITIES = [
  { name: 'San Francisco (PST)', tz: 'America/Los_Angeles', offset: -8 },
  { name: 'New York (EST)', tz: 'America/New_York', offset: -5 },
  { name: 'London (GMT)', tz: 'Europe/London', offset: 0 },
  { name: 'Berlin (CET)', tz: 'Europe/Berlin', offset: 1 },
  { name: 'Mumbai (IST)', tz: 'Asia/Kolkata', offset: 5.5 },
  { name: 'Tokyo (JST)', tz: 'Asia/Tokyo', offset: 9 },
];

export function TimeZoneConverterTool() {
  const [utcHour, setUtcHour] = useState(15);
  const fmtHour = (h) => {
    const wrapped = ((h % 24) + 24) % 24;
    const hr = Math.floor(wrapped);
    const min = Math.round((wrapped - hr) * 60);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const hr12 = hr % 12 === 0 ? 12 : hr % 12;
    return `${hr12}:${min.toString().padStart(2, '0')} ${ampm}`;
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          <Globe className="w-5 h-5 text-[#4F46E5]" /> 24-Hour Global Meeting Overlap Planner
        </div>
        <div className="text-xs font-bold text-[#4F46E5] tabular-nums">Selected UTC Time: {fmtHour(utcHour)}</div>
      </div>
      <input type="range" min="0" max="23" step="0.5" value={utcHour} onChange={(e) => setUtcHour(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {WORLD_CITIES.map((c) => {
          const localHr = ((utcHour + c.offset) % 24 + 24) % 24;
          const workHours = localHr >= 9 && localHr <= 18;
          return (
            <div key={c.name} className={`rounded-xl p-4 border ${workHours ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20' : 'border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30]'}`}>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-900 dark:text-white">{c.name}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${workHours ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300'}`}>
                  {workHours ? 'Business Hours' : 'Off Hours'}
                </span>
              </div>
              <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white mt-2 tabular-nums">
                {fmtHour(utcHour + c.offset)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =================== 3. CURRENCY CONVERTER ===================
const FX_RATES = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 153.4, INR: 84.1, CAD: 1.39, AUD: 1.52, SGD: 1.33 };

export function CurrencyConverterTool() {
  const [amount, setAmount] = useState(1000);
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');

  const usdBase = amount / FX_RATES[from];
  const converted = usdBase * FX_RATES[to];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Amount</label>
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold text-base" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">From Currency</label>
          <select value={from} onChange={(e) => setFrom(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold text-sm">
            {Object.keys(FX_RATES).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">To Currency</label>
          <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold text-sm">
            {Object.keys(FX_RATES).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#4F46E5] flex items-center gap-1.5">
            <BadgeDollarSign className="w-4 h-4" /> Reference Benchmark Conversion (Offline Rates)
          </div>
          <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white tabular-nums mt-1">
            {converted.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
          </div>
        </div>
        <div className="text-xs font-mono text-gray-600 dark:text-gray-300">
          1 {from} = {(FX_RATES[to] / FX_RATES[from]).toFixed(4)} {to}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(FX_RATES).map(([code, r]) => (
          <div key={code} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <div className="text-[11px] font-bold text-gray-500">{code}</div>
            <div className="font-display font-bold text-base text-gray-900 dark:text-white tabular-nums">
              {(usdBase * r).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =================== 4. BMI & CALORIE CALCULATORS ===================
export function HealthCalculatorsTool({ slug }) {
  const [unit, setUnit] = useState('metric');
  const [weightKg, setWeightKg] = useState(72);
  const [heightCm, setHeightCm] = useState(176);
  const [age, setAge] = useState(29);
  const [sex, setSex] = useState('male');
  const [activity, setActivity] = useState(1.55);

  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  const bmiCat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal Weight' : bmi < 30 ? 'Overweight' : 'Obese';

  if (slug === 'bmi-calculator') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-display font-bold text-base flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-rose-500" /> Measurements
            </span>
            <div className="flex gap-1 bg-[#F8F8FC] dark:bg-[#1A1E30] p-1 rounded-lg">
              {['metric', 'imperial'].map((u) => (
                <button key={u} type="button" onClick={() => setUnit(u)} className={`px-3 py-1 rounded text-xs font-semibold capitalize cursor-pointer ${unit === u ? 'bg-[#4F46E5] text-white' : ''}`}>
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Height ({unit === 'metric' ? `${heightCm} cm` : `${(heightCm / 2.54).toFixed(1)} in`})</span>
            </div>
            <input type="range" min="130" max="220" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Weight ({unit === 'metric' ? `${weightKg} kg` : `${Math.round(weightKg * 2.205)} lbs`})</span>
            </div>
            <input type="range" min="35" max="160" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
          <div className="rounded-2xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#4F46E5]">Body Mass Index</div>
              <div className="font-display font-extrabold text-4xl text-gray-900 dark:text-white tabular-nums">{bmi.toFixed(1)}</div>
            </div>
            <span className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#131624] font-bold text-sm text-[#4F46E5] shadow-sm">{bmiCat}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { cat: 'Underweight', range: '< 18.5' },
              { cat: 'Healthy Weight', range: '18.5 – 24.9' },
              { cat: 'Overweight', range: '25.0 – 29.9' },
              { cat: 'Obesity Class I+', range: '≥ 30.0' },
            ].map((row) => (
              <div key={row.cat} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 flex justify-between">
                <span className="font-semibold">{row.cat}</span>
                <span className="font-mono text-gray-500">{row.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Daily Calorie Needs (Mifflin-St Jeor)
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  const tdee = Math.round(bmr * activity);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-base flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" /> Mifflin-St Jeor Profile
          </span>
          <div className="flex gap-1 bg-[#F8F8FC] dark:bg-[#1A1E30] p-1 rounded-lg">
            {['male', 'female'].map((s) => (
              <button key={s} type="button" onClick={() => setSex(s)} className={`px-3 py-1 rounded text-xs font-semibold capitalize cursor-pointer ${sex === s ? 'bg-[#4F46E5] text-white' : ''}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-gray-500">Age</label>
            <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm font-bold" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-gray-500">Weight (kg)</label>
            <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm font-bold" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-gray-500">Height (cm)</label>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm font-bold" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Activity Level</label>
          <select value={activity} onChange={(e) => setActivity(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm">
            <option value={1.2}>Sedentary (desk job)</option>
            <option value={1.375}>Lightly Active (1–3 days/wk)</option>
            <option value={1.55}>Moderately Active (3–5 days/wk)</option>
            <option value={1.725}>Very Active (6–7 days/wk)</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
            <div className="text-xs font-semibold text-[#4F46E5]">Maintenance (TDEE)</div>
            <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white tabular-nums">{tdee} kcal</div>
          </div>
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
            <div className="text-xs font-semibold text-gray-500">Basal Metabolic Rate</div>
            <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white tabular-nums">{Math.round(bmr)} kcal</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'Cut (-500 kcal)', val: `${tdee - 500}` },
            { label: 'Protein (30%)', val: `${Math.round((tdee * 0.3) / 4)}g` },
            { label: 'Lean Bulk (+300)', val: `${tdee + 300}` },
          ].map((m) => (
            <div key={m.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
              <div className="text-[11px] text-gray-500">{m.label}</div>
              <div className="font-display font-bold text-base text-gray-900 dark:text-white tabular-nums">{m.val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// =================== 5. REMAINING CALCULATORS (Salary, Age, Margin, Date Diff, Percentage, GST/VAT, Discount, Compound) ===================
export function FinanceAndMathCalculatorsTool({ slug }) {
  const [salary, setSalary] = useState(96000);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [dob, setDob] = useState('1996-05-14');
  const [dateA, setDateA] = useState('2025-01-01');
  const [dateB, setDateB] = useState('2025-12-31');
  const [cost, setCost] = useState(45);
  const [revenue, setRevenue] = useState(120);
  const [pctX, setPctX] = useState(20);
  const [pctY, setPctY] = useState(450);
  const [taxNet, setTaxNet] = useState(1000);
  const [taxRate, setTaxRate] = useState(18);
  const [listPrice, setListPrice] = useState(240);
  const [disc1, setDisc1] = useState(25);
  const [disc2, setDisc2] = useState(10);
  const [compInitial, setCompInitial] = useState(10000);
  const [compMonthly, setCompMonthly] = useState(500);
  const [compRate, setCompRate] = useState(8);
  const [compYears, setCompYears] = useState(15);

  if (slug === 'salary-to-hourly') {
    const annualHours = hoursPerWeek * 52;
    const hourly = annualHours > 0 ? salary / annualHours : 0;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Annual Salary ($)</label>
            <input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Hours / Week</label>
            <input type="number" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Hourly Rate', v: `$${hourly.toFixed(2)}` },
            { label: 'Daily (8h)', v: `$${(hourly * 8).toFixed(2)}` },
            { label: 'Weekly', v: `$${(salary / 52).toFixed(2)}` },
            { label: 'Monthly', v: `$${(salary / 12).toFixed(2)}` },
          ].map((r) => (
            <div key={r.label} className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
              <div className="text-[11px] font-semibold text-[#4F46E5]">{r.label}</div>
              <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white tabular-nums mt-0.5">{r.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'age-calculator') {
    const birth = new Date(dob);
    const now = new Date();
    const diffMs = Math.max(0, now - birth);
    const totalDays = Math.floor(diffMs / 86400000);
    const years = Math.floor(totalDays / 365.2425);
    const months = Math.floor((totalDays % 365.2425) / 30.4375);
    const days = Math.floor((totalDays % 365.2425) % 30.4375);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          <CalendarHeart className="w-5 h-5 text-[#4F46E5]" /> Date of Birth
        </div>
        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-semibold" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Years Old', v: years },
            { label: 'Months + Days', v: `${months}m ${days}d` },
            { label: 'Total Days Lived', v: totalDays.toLocaleString() },
            { label: 'Total Hours', v: (totalDays * 24).toLocaleString() },
          ].map((x) => (
            <div key={x.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="text-[11px] text-gray-500">{x.label}</div>
              <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white tabular-nums mt-0.5">{x.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'date-difference-calculator') {
    const start = new Date(dateA);
    const end = new Date(dateB);
    const days = Math.abs(Math.round((end - start) / 86400000));
    const approxBusiness = Math.round((days * 5) / 7);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Start Date</label>
            <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">End Date</label>
            <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14]" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Calendar Days', v: days },
            { label: 'Weeks', v: (days / 7).toFixed(1) },
            { label: 'Est. Business Days', v: approxBusiness },
          ].map((d) => (
            <div key={d.label} className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
              <div className="text-[11px] font-semibold text-[#4F46E5]">{d.label}</div>
              <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white tabular-nums">{d.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'profit-margin-calculator') {
    const profit = revenue - cost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const markup = cost > 0 ? (profit / cost) * 100 : 0;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Unit Cost ($)</label>
            <input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Selling Price ($)</label>
            <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Gross Profit', v: `$${profit.toFixed(2)}` },
            { label: 'Gross Margin %', v: `${margin.toFixed(1)}%` },
            { label: 'Markup %', v: `${markup.toFixed(1)}%` },
          ].map((m) => (
            <div key={m.label} className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
              <div className="text-[11px] font-semibold text-[#4F46E5]">{m.label}</div>
              <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white tabular-nums">{m.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'percentage-calculator') {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Value X (%)</label>
            <input type="number" value={pctX} onChange={(e) => setPctX(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Base Value Y</label>
            <input type="number" value={pctY} onChange={(e) => setPctY(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: `${pctX}% of ${pctY}`, v: ((pctX / 100) * pctY).toFixed(2) },
            { label: `${pctX} is what % of ${pctY}?`, v: pctY ? `${((pctX / pctY) * 100).toFixed(2)}%` : '0%' },
            { label: `% Change (${pctX} → ${pctY})`, v: pctX ? `${(((pctY - pctX) / pctX) * 100).toFixed(1)}%` : '0%' },
          ].map((c) => (
            <div key={c.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="text-[11px] text-gray-500">{c.label}</div>
              <div className="font-display font-extrabold text-2xl text-[#4F46E5] tabular-nums mt-0.5">{c.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'gst-vat-calculator') {
    const taxAmt = (taxNet * taxRate) / 100;
    const inclusiveNet = taxNet / (1 + taxRate / 100);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Amount ($)</label>
            <input type="number" value={taxNet} onChange={(e) => setTaxNet(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">GST / VAT Rate (%)</label>
            <input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
            <div className="text-xs font-bold text-[#4F46E5]">Add Tax (Exclusive → Gross)</div>
            <div className="font-display font-extrabold text-2xl mt-1 tabular-nums">${(taxNet + taxAmt).toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-1">Tax component: +${taxAmt.toFixed(2)}</div>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-4">
            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Extract Tax (Inclusive → Net)</div>
            <div className="font-display font-extrabold text-2xl mt-1 tabular-nums">${inclusiveNet.toFixed(2)}</div>
            <div className="text-xs text-gray-500 mt-1">Included tax: ${(taxNet - inclusiveNet).toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'discount-calculator') {
    const after1 = listPrice * (1 - disc1 / 100);
    const finalPrice = after1 * (1 - disc2 / 100);
    const saved = listPrice - finalPrice;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Original Price ($)</label>
            <input type="number" value={listPrice} onChange={(e) => setListPrice(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Primary Discount (%)</label>
            <input type="number" value={disc1} onChange={(e) => setDisc1(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Extra Stacked Coupon (%)</label>
            <input type="number" value={disc2} onChange={(e) => setDisc2(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#4F46E5]">Final Sale Price</div>
            <div className="font-display font-extrabold text-3xl tabular-nums">${finalPrice.toFixed(2)}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-emerald-600">You Save</div>
            <div className="font-display font-bold text-xl text-emerald-600 tabular-nums">${saved.toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  // Compound Interest Calculator
  const mr = compRate / 100 / 12;
  const totalMos = compYears * 12;
  const futureVal =
    mr === 0
      ? compInitial + compMonthly * totalMos
      : compInitial * Math.pow(1 + mr, totalMos) + compMonthly * ((Math.pow(1 + mr, totalMos) - 1) / mr);
  const totalContrib = compInitial + compMonthly * totalMos;
  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Initial ($)', val: compInitial, set: setCompInitial },
          { label: 'Monthly ($)', val: compMonthly, set: setCompMonthly },
          { label: 'Annual Yield (%)', val: compRate, set: setCompRate },
          { label: 'Horizon (Yrs)', val: compYears, set: setCompYears },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-[11px] font-semibold text-gray-500 mb-1">{f.label}</label>
            <input type="number" value={f.val} onChange={(e) => f.set(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold text-sm" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
          <div className="text-xs font-semibold text-[#4F46E5]">Projected Portfolio Balance</div>
          <div className="font-display font-extrabold text-3xl tabular-nums mt-0.5">${Math.round(futureVal).toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
          <div className="text-xs text-gray-500">Total Principal Contributed</div>
          <div className="font-display font-bold text-2xl tabular-nums mt-0.5">${Math.round(totalContrib).toLocaleString()}</div>
        </div>
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-4">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Compound Interest Earned</div>
          <div className="font-display font-bold text-2xl text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
            +${Math.round(futureVal - totalContrib).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}

// =================== 6. BUSINESS TOOLS SUITE (Invoice, NDA PDF, ROI, Break-even, Quote, Hourly, SaaS) ===================
export function BusinessToolsSuite({ slug }) {
  const { recordToolRun, showToast } = useApp();

  // Invoice & Quote Builder
  const [clientName, setClientName] = useState('Acme Robotics Inc.');
  const [invoiceNo, setInvoiceNo] = useState('INV-2025-042');
  const [rows, setRows] = useState([
    { desc: 'Frontend Architecture Sprint', qty: 24, rate: 140 },
    { desc: 'Interactive 3D Hero Implementation', qty: 1, rate: 1800 },
  ]);
  const [taxPct, setTaxPct] = useState(8.5);

  // NDA PDF Maker
  const [partyA, setPartyA] = useState('ToolNest Labs LLC');
  const [partyB, setPartyB] = useState('Horizon Ventures Partner');
  const [ndaTermYears, setNdaTermYears] = useState(3);

  // ROI / Break-even / SaaS
  const [invest, setInvest] = useState(25000);
  const [returned, setReturned] = useState(64000);
  const [monthsRoi, setMonthsRoi] = useState(18);
  const [fixedCost, setFixedCost] = useState(18000);
  const [unitPrice, setUnitPrice] = useState(85);
  const [unitVarCost, setUnitVarCost] = useState(25);
  const [customers, setCustomers] = useState(140);
  const [arpu, setArpu] = useState(49);
  const [churnPct, setChurnPct] = useState(3.2);
  const [cac, setCac] = useState(320);

  // Hourly Billing
  const [logs, setLogs] = useState([
    { task: 'Design System Polish', hours: 4.5, rate: 125 },
    { task: 'Client-Side PDF Integration', hours: 6.0, rate: 125 },
  ]);

  const exportInvoicePdf = async () => {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const reg = await pdfDoc.embedFont(StandardFonts.Helvetica);

    page.drawText(slug === 'quote-proposal-builder' ? 'PROJECT PROPOSAL & QUOTE' : 'INVOICE', { x: 48, y: 775, size: 22, font: bold, color: rgb(0.31, 0.27, 0.9) });
    page.drawText(`Reference: ${invoiceNo}   |   Client: ${clientName}`, { x: 48, y: 745, size: 11, font: reg });

    let y = 695;
    rows.forEach((r) => {
      page.drawText(`${r.desc}  (${r.qty} x $${r.rate})`, { x: 48, y, size: 11, font: reg });
      page.drawText(`$${(r.qty * r.rate).toFixed(2)}`, { x: 470, y, size: 11, font: bold });
      y -= 24;
    });
    const subtotal = rows.reduce((a, r) => a + r.qty * r.rate, 0);
    const total = subtotal * (1 + taxPct / 100);
    page.drawText(`Total Due (incl. ${taxPct}% tax): $${total.toFixed(2)}`, { x: 48, y: y - 24, size: 14, font: bold, color: rgb(0.06, 0.72, 0.51) });

    const bytes = await pdfDoc.save();
    downloadBytes(bytes, `${invoiceNo.toLowerCase()}.pdf`, 'application/pdf');
    recordToolRun(slug, `Exported ${invoiceNo}.pdf ($${total.toFixed(2)})`);
    showToast('Downloaded printable PDF');
  };

  if (slug === 'invoice-generator' || slug === 'quote-proposal-builder') {
    const subtotal = rows.reduce((a, r) => a + r.qty * r.rate, 0);
    const total = subtotal * (1 + taxPct / 100);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Client / Company Name</label>
            <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Document Number</label>
            <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Tax Rate (%)</label>
            <input type="number" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
        </div>

        <div className="space-y-2.5">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input value={r.desc} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, desc: e.target.value } : x)))} className="col-span-6 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
              <input type="number" value={r.qty} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, qty: Number(e.target.value) } : x)))} className="col-span-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
              <input type="number" value={r.rate} onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, rate: Number(e.target.value) } : x)))} className="col-span-3 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
              <button type="button" onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))} className="col-span-1 text-gray-400 hover:text-rose-500 flex justify-center cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setRows((p) => [...p, { desc: 'Additional Consulting Item', qty: 1, rate: 250 }])} className="text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Line Item
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-200 dark:border-[#262B40]">
          <div>
            <div className="text-xs text-gray-500">Total Amount Due</div>
            <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white tabular-nums">${total.toFixed(2)}</div>
          </div>
          <button type="button" onClick={exportInvoicePdf} className="tn-btn-primary px-5 py-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Download className="w-4 h-4" /> Export Printable PDF
          </button>
        </div>
      </div>
    );
  }

  if (slug === 'fast-nda-maker') {
    const generateNda = async () => {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]);
      const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const reg = await pdfDoc.embedFont(StandardFonts.Helvetica);
      page.drawText('MUTUAL NON-DISCLOSURE AGREEMENT', { x: 48, y: 775, size: 18, font: bold, color: rgb(0.31, 0.27, 0.9) });
      page.drawText(`Disclosing / Receiving Parties: ${partyA} and ${partyB}`, { x: 48, y: 735, size: 11, font: bold });
      page.drawText(`Term Duration: ${ndaTermYears} Years from Effective Date (${new Date().toISOString().slice(0, 10)})`, { x: 48, y: 710, size: 10.5, font: reg });
      page.drawText('1. Both parties agree to safeguard proprietary technical, financial, and product data.', { x: 48, y: 660, size: 10.5, font: reg });
      page.drawText('2. Confidential materials shall not be shared with external third parties without consent.', { x: 48, y: 635, size: 10.5, font: reg });
      page.drawText('Signature A: ______________________       Signature B: ______________________', { x: 48, y: 180, size: 11, font: reg });
      const bytes = await pdfDoc.save();
      downloadBytes(bytes, 'mutual-nda-ready.pdf', 'application/pdf');
      recordToolRun('fast-nda-maker', `Generated NDA PDF (${partyA} & ${partyB})`);
      showToast('Downloaded Mutual NDA PDF');
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Party A (Your Entity)</label>
            <input value={partyA} onChange={(e) => setPartyA(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Party B (Counterparty)</label>
            <input value={partyB} onChange={(e) => setPartyB(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Confidentiality Term (Yrs)</label>
            <input type="number" value={ndaTermYears} onChange={(e) => setNdaTermYears(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
        </div>
        <button type="button" onClick={generateNda} className="tn-btn-primary px-5 py-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
          <FileSignature className="w-4 h-4" /> Generate & Download Ready-to-Sign NDA PDF
        </button>
      </div>
    );
  }

  if (slug === 'startup-roi-estimator') {
    const net = returned - invest;
    const roi = invest > 0 ? (net / invest) * 100 : 0;
    const annRoi = monthsRoi > 0 ? (Math.pow(returned / Math.max(1, invest), 12 / monthsRoi) - 1) * 100 : 0;
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Invested Capital ($)</label>
            <input type="number" value={invest} onChange={(e) => setInvest(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Returned Value ($)</label>
            <input type="number" value={returned} onChange={(e) => setReturned(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Holding Months</label>
            <input type="number" value={monthsRoi} onChange={(e) => setMonthsRoi(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Net Return', v: `$${net.toLocaleString()}` },
            { label: 'Total ROI %', v: `${roi.toFixed(1)}%` },
            { label: 'Annualized CAGR', v: `${annRoi.toFixed(1)}%` },
          ].map((x) => (
            <div key={x.label} className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
              <div className="text-[11px] font-semibold text-[#4F46E5]">{x.label}</div>
              <div className="font-display font-extrabold text-2xl tabular-nums mt-0.5">{x.v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'break-even-calculator') {
    const contrib = Math.max(0.01, unitPrice - unitVarCost);
    const units = Math.ceil(fixedCost / contrib);
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Fixed Operating Costs ($)</label>
            <input type="number" value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Unit Price ($)</label>
            <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Variable Cost / Unit ($)</label>
            <input type="number" value={unitVarCost} onChange={(e) => setUnitVarCost(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
            <div className="text-xs font-semibold text-[#4F46E5]">Break-Even Volume</div>
            <div className="font-display font-extrabold text-3xl tabular-nums mt-0.5">{units.toLocaleString()} units</div>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-4">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Break-Even Revenue</div>
            <div className="font-display font-extrabold text-3xl tabular-nums mt-0.5">${(units * unitPrice).toLocaleString()}</div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'hourly-billing-tracker') {
    const totalHours = logs.reduce((a, l) => a + l.hours, 0);
    const totalBill = logs.reduce((a, l) => a + l.hours * l.rate, 0);
    const exportCsv = () => {
      const csv = ['Task,Hours,Rate,Subtotal', ...logs.map((l) => `"${l.task}",${l.hours},${l.rate},${(l.hours * l.rate).toFixed(2)}`)].join('\n');
      downloadText(csv, 'timesheet-billing.csv', 'text/csv');
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        {logs.map((l, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input value={l.task} onChange={(e) => setLogs((p) => p.map((x, idx) => (idx === i ? { ...x, task: e.target.value } : x)))} className="col-span-6 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
            <input type="number" step="0.5" value={l.hours} onChange={(e) => setLogs((p) => p.map((x, idx) => (idx === i ? { ...x, hours: Number(e.target.value) } : x)))} className="col-span-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
            <input type="number" value={l.rate} onChange={(e) => setLogs((p) => p.map((x, idx) => (idx === i ? { ...x, rate: Number(e.target.value) } : x)))} className="col-span-3 px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs" />
            <button type="button" onClick={() => setLogs((p) => p.filter((_, idx) => idx !== i))} className="col-span-1 text-gray-400 hover:text-rose-500 flex justify-center cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-200 dark:border-[#262B40]">
          <div className="text-sm font-bold">
            Total: {totalHours.toFixed(1)} hrs · <span className="text-[#4F46E5]">${totalBill.toFixed(2)}</span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setLogs((p) => [...p, { task: 'New Task', hours: 2, rate: 125 }])} className="px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer">
              + Add Row
            </button>
            <button type="button" onClick={exportCsv} className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              Export CSV
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SaaS Metrics Calculator
  const mrr = customers * arpu;
  const arr = mrr * 12;
  const ltv = churnPct > 0 ? arpu / (churnPct / 100) : 0;
  const ratio = cac > 0 ? ltv / cac : 0;
  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Customers', val: customers, set: setCustomers },
          { label: 'ARPU ($/mo)', val: arpu, set: setArpu },
          { label: 'Monthly Churn (%)', val: churnPct, set: setChurnPct },
          { label: 'Blended CAC ($)', val: cac, set: setCac },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-[11px] font-semibold text-gray-500 mb-1">{f.label}</label>
            <input type="number" step="any" value={f.val} onChange={(e) => f.set(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-bold text-sm" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'MRR', v: `$${mrr.toLocaleString()}` },
          { label: 'ARR', v: `$${arr.toLocaleString()}` },
          { label: 'Customer LTV', v: `$${Math.round(ltv).toLocaleString()}` },
          { label: 'LTV : CAC Ratio', v: `${ratio.toFixed(1)}x` },
        ].map((m) => (
          <div key={m.label} className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 p-4">
            <div className="text-[11px] font-semibold text-[#4F46E5]">{m.label}</div>
            <div className="font-display font-extrabold text-2xl tabular-nums mt-0.5">{m.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
