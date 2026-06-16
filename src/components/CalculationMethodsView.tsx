/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  RefreshCcw, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  Zap,
  TrendingUp,
  Percent,
  Calculator
} from 'lucide-react';

interface CalculationMethodsViewProps {
  isMobileView: boolean;
}

type MethodType = 'split' | 'double_half' | 'times_nine' | 'split_divide';

export default function CalculationMethodsView({ isMobileView }: CalculationMethodsViewProps) {
  const [activeMethod, setActiveMethod] = useState<MethodType>('split');

  // Method 1: Splitting state
  const [splitNum, setSplitNum] = useState<number>(14);
  const [splitMul, setSplitNum2] = useState<number>(6);

  // Method 2: Double & Half State
  const [dhNum1, setDhNum1] = useState<number>(12);
  const [dhNum2, setDhNum2] = useState<number>(15);

  // Method 3: Times 9 State
  const [nineNum, setNineNum] = useState<number>(14);

  // Method 4: Split Division State
  const [divNum, setDivNum] = useState<number>(85);
  const [divDen, setDivDen] = useState<number>(5);

  // Playground Practice State
  const [playAnswer, setPlayAnswer] = useState<string>('');
  const [playStatus, setPlayStatus] = useState<'none' | 'success' | 'error'>('none');
  const [playScore, setPlayScore] = useState<number>(0);
  const [playTotal, setPlayCount] = useState<number>(0);
  
  // Custom practice puzzle
  const [practiceQuestion, setPracticeQuestion] = useState<{
    num1: number;
    num2: number;
    type: 'mul' | 'div';
    methodText: string;
    expected: number;
  }>({
    num1: 16,
    num2: 5,
    type: 'mul',
    methodText: 'მამრავლის განახევრებით და გაორმაგებით: 16 × 5 = 8 × 10',
    expected: 80
  });

  const generateNewPractice = () => {
    const types: ('mul_split' | 'double_half' | 'times_nine' | 'div_split')[] = [
      'mul_split', 'double_half', 'times_nine', 'div_split'
    ];
    const chosenType = types[Math.floor(Math.random() * types.length)];
    
    setPlayAnswer('');
    setPlayStatus('none');

    if (chosenType === 'mul_split') {
      const n1 = Math.floor(Math.random() * 8) + 11; // 11-18
      const n2 = Math.floor(Math.random() * 5) + 3;  // 3-7
      setPracticeQuestion({
        num1: n1,
        num2: n2,
        type: 'mul',
        methodText: `თანამამრავლის დაშლით: ${n1} × ${n2} = (10 + ${n1 - 10}) × ${n2}`,
        expected: n1 * n2
      });
    } else if (chosenType === 'double_half') {
      const evens = [8, 12, 14, 16, 18];
      const n1 = evens[Math.floor(Math.random() * evens.length)];
      const n2 = 15;
      setPracticeQuestion({
        num1: n1,
        num2: n2,
        type: 'mul',
        methodText: `განახევრებით და გაორმაგებით: ${n1} × ${n2} = ${n1 / 2} × ${n2 * 2}`,
        expected: n1 * n2
      });
    } else if (chosenType === 'times_nine') {
      const n1 = Math.floor(Math.random() * 12) + 11; // 11-22
      setPracticeQuestion({
        num1: n1,
        num2: 9,
        type: 'mul',
        methodText: `9-ზე გამრავლების ხერხით: ${n1} × 9 = ${n1} × (10 - 1)`,
        expected: n1 * 9
      });
    } else {
      const factorPairs = [
        { a: 72, b: 4 }, { a: 84, b: 6 }, { a: 95, b: 5 }, { a: 96, b: 8 }, { a: 112, b: 7 }
      ];
      const pair = factorPairs[Math.floor(Math.random() * factorPairs.length)];
      setPracticeQuestion({
        num1: pair.a,
        num2: pair.b,
        type: 'div',
        methodText: `გასაყოფის დაშლით შესაკრებებად, რომლებიც უნაშთოდ იყოფა ${pair.b}-ზე`,
        expected: pair.a / pair.b
      });
    }
  };

  const handleCheckPlay = () => {
    const ans = parseInt(playAnswer.trim());
    if (isNaN(ans)) return;

    if (ans === practiceQuestion.expected) {
      setPlayStatus('success');
      setPlayScore(s => s + 1);
      setPlayCount(c => c + 1);
      setTimeout(() => {
        generateNewPractice();
      }, 2000);
    } else {
      setPlayStatus('error');
      setPlayCount(c => c + 1);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 font-sans">
      {/* Horizontal sub-navigation */}
      <div className="flex bg-slate-100 p-1 rounded-2xl w-full max-w-4xl mx-auto justify-between border border-slate-200 overflow-x-auto gap-0.5">
        {[
          { id: 'split', label: 'თანამამრავლთა დაშლა 🧩', desc: 'აშენე შესაკრებებით' },
          { id: 'double_half', label: 'განახევრება-გაორმაგება 🔄', desc: 'შეცვალე პროპორციები' },
          { id: 'times_nine', label: 'გამრავლება 9-ზე ⚡', desc: '(10 - 1) მეთოდი' },
          { id: 'split_divide', label: 'ნაწილ-ნაწილ გაყოფა ➗', desc: 'დაშალე გასაყოფი' }
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setActiveMethod(btn.id as MethodType)}
            className={`flex-1 py-3.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap min-w-[140px] flex flex-col items-center justify-center ${
              activeMethod === btn.id 
                ? 'bg-white text-[#2C7A7B] shadow-md border-b-2 border-[#38B2AC]' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
            }`}
          >
            <span className="font-extrabold text-xs">{btn.label}</span>
            <span className="text-[9px] opacity-70 mt-0.5 font-sans font-medium">{btn.desc}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
        {/* Method workspace */}
        <div className="lg:col-span-8 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-md text-left">
          
          <AnimatePresence mode="wait">
            {activeMethod === 'split' && (
              <motion.div 
                key="split-sec" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="flex flex-col gap-6"
              >
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    <span>თანამამრავლთა დაშლის მეთოდი 🧩</span>
                    <Sparkles size={16} className="text-[#38B2AC]" />
                  </h3>
                  <p className="text-xs text-slate-500 font-bold leading-relaxed">
                    ეს ხერხი ითვალისწინებს ორნიშნა რიცხვის დაშლას მრგვალ ათეულად და ერთეულებად. ასე უფრო მარტივია გამრავლება გონებაში!
                  </p>
                </div>

                {/* Input control block */}
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-150 shadow-inner">
                  <div className="flex flex-col gap-1 w-24">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 1</span>
                    <input
                      type="number"
                      min={11}
                      max={99}
                      value={splitNum}
                      onChange={e => setSplitNum(Math.max(11, Math.min(99, parseInt(e.target.value) || 11)))}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <span className="font-black text-slate-400 text-lg mt-4">×</span>
                  <div className="flex flex-col gap-1 w-20">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 2</span>
                    <input
                      type="number"
                      min={2}
                      max={9}
                      value={splitMul}
                      onChange={e => setSplitNum2(Math.max(2, Math.min(9, parseInt(e.target.value) || 2)))}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500 max-w-sm ml-2">
                    <span>დამოუკიდებლად აირჩიეთ ნებისმიერი ორნიშნა რიცხვი (11-99) და ერთნიშნა მამრავლი (2-9).</span>
                  </div>
                </div>

                {/* Visual Math Step layout */}
                {(() => {
                  const tens = Math.floor(splitNum / 10) * 10;
                  const ones = splitNum % 10;
                  return (
                    <div className="flex flex-col gap-5 bg-[#E6FFFA]/45 p-6 rounded-2.5xl border border-teal-100 shadow-sm relative overflow-x-auto font-mono">
                      {/* Step 1: Base question */}
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                        <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                          გვაქვს: <span className="text-xl font-black text-[#2C7A7B] font-mono">{splitNum} × {splitMul}</span>
                        </span>
                      </div>

                      {/* Step 2: Bracket breakdown */}
                      <div className="flex items-center gap-3 pl-0">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                        <span className="text-slate-800 text-sm font-extrabold select-none flex items-center gap-1.5">
                          დავშალოთ: <span className="text-xl font-black text-slate-800 font-mono">({tens} + {ones}) × {splitMul}</span>
                        </span>
                      </div>

                      {/* Step 3: Distribution */}
                      <div className="flex items-center gap-3 pl-0">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                        <span className="text-slate-800 text-sm font-extrabold select-none flex items-center gap-1.5">
                          გავამრავლოთ ცალ-ცალკე: <span className="text-xl font-black text-slate-800 font-mono">({tens} × {splitMul}) + ({ones} × {splitMul})</span>
                        </span>
                      </div>

                      <div className="w-full h-[1px] bg-teal-200 border-t border-dashed" />

                      {/* Step 4: Simple sum */}
                      <div className="flex items-center gap-3 pl-0">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">4</span>
                        <span className="text-slate-800 text-sm font-extrabold select-none flex items-center gap-1.5">
                          მივიღებთ: <span className="text-xl font-black text-slate-800 font-mono">{tens * splitMul} + {ones * splitMul} = <span className="text-red-500 font-black">{splitNum * splitMul}</span></span>
                        </span>
                      </div>
                    </div>
                  );
                })()}

              </motion.div>
            )}

            {activeMethod === 'double_half' && (
              <motion.div 
                key="dh-sec" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="flex flex-col gap-6"
              >
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    <span>განახევრების და გაორმაგების მეთოდი 🔄</span>
                    <Sparkles size={16} className="text-[#38B2AC]" />
                  </h3>
                  <p className="text-xs text-slate-500 font-bold leading-relaxed">
                    თუ ერთ თანამამრავლს გავანახევრებთ, ხოლო მეორეს გავაორმაგებთ, ჯამური ნამრავლი უცვლელი დარჩება! ეს განსაკუთრებით მოსახერხებელია, როდესაც ერთი რიცხვი ლუწია, ხოლო მეორე ბოლოვდება 5-ით ან არის 15, 25.
                  </p>
                </div>

                {/* Input control block */}
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-150 shadow-inner">
                  <div className="flex flex-col gap-1 w-24">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">ლუწი რიცხვი</span>
                    <input
                      type="number"
                      step={2}
                      min={2}
                      max={100}
                      value={dhNum1}
                      onChange={e => {
                        const val = parseInt(e.target.value) || 2;
                        // Forcing even number
                        setDhNum1(val % 2 === 0 ? Math.max(2, Math.min(100, val)) : Math.max(2, Math.min(100, val + 1)));
                      }}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <span className="font-black text-slate-400 text-lg mt-4">×</span>
                  <div className="flex flex-col gap-1 w-24">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">ბოლოვდება 5-ით</span>
                    <input
                      type="number"
                      min={5}
                      max={95}
                      value={dhNum2}
                      onChange={e => {
                        const val = parseInt(e.target.value) || 5;
                        setDhNum2(Math.max(5, Math.min(95, val)));
                      }}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500 max-w-xs ml-2">
                    <span>აირჩიეთ ნებისმიერი ლუწი რიცხვი და რიცხვი, რომელიც მარტივად გასაორმაგებელია (მაგ. 15, 25, 35).</span>
                  </div>
                </div>

                {/* Implementation view */}
                <div className="flex flex-col gap-5 bg-[#E6FFFA]/45 p-6 rounded-2.5xl border border-teal-100 shadow-sm relative font-mono">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      მარტივი სახე: <span className="text-xl font-black text-[#2C7A7B] font-mono">{dhNum1} × {dhNum2}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      განახევრება & გაორმაგება: <span className="text-xl font-black text-slate-800 font-mono">({dhNum1} : 2) × ({dhNum2} × 2)</span>
                    </span>
                  </div>

                  <div className="w-full h-[1px] bg-teal-200 border-t border-dashed" />

                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      მივიღებთ: <span className="text-xl font-black text-slate-800 font-mono">{dhNum1 / 2} × {dhNum2 * 2} = <span className="text-red-500 font-black">{(dhNum1 * dhNum2)}</span></span>
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeMethod === 'times_nine' && (
              <motion.div 
                key="nine-sec" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="flex flex-col gap-6"
              >
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    <span>9-ზე გამრავლების ხერხი ⚡</span>
                    <Sparkles size={16} className="text-[#38B2AC]" />
                  </h3>
                  <p className="text-xs text-slate-500 font-bold leading-relaxed">
                    რიცხვის 9-ზე გამრავლება გონებაში გაცილებით იოლდება, თუ მას ჯერ გავამრავლებთ 10-ზე და შემდეგ გამოვაკლებთ თავის თავს! ანუ ვიყენებთ ფორმულას: a × 9 = a × (10 - 1).
                  </p>
                </div>

                {/* Input control block */}
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-150 shadow-inner">
                  <div className="flex flex-col gap-1 w-28">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი A</span>
                    <input
                      type="number"
                      min={2}
                      max={999}
                      value={nineNum}
                      onChange={e => setNineNum(Math.max(2, Math.min(999, parseInt(e.target.value) || 2)))}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <span className="font-black text-slate-400 text-lg mt-4">×</span>
                  <div className="w-16 p-2 bg-slate-205 rounded-xl border border-slate-300 font-black text-center text-sm bg-slate-200">
                    9
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500 max-w-xs ml-2">
                    <span>შეიყვანეთ ნებისმიერი ორნიშნა ან სამნიშნა რიცხვი.</span>
                  </div>
                </div>

                {/* Implementation view */}
                <div className="flex flex-col gap-5 bg-[#E6FFFA]/45 p-6 rounded-2.5xl border border-teal-100 shadow-sm relative font-mono">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      მარტივი სახე: <span className="text-xl font-black text-[#2C7A7B] font-mono">{nineNum} × 9</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      გონებაში გარდაქმნა: <span className="text-xl font-black text-slate-800 font-mono">{nineNum} × (10 - 1)</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      ცალ-ცალკე განაწილება: <span className="text-xl font-black text-slate-800 font-mono">({nineNum} × 10) - {nineNum}</span>
                    </span>
                  </div>

                  <div className="w-full h-[1px] bg-teal-200 border-t border-dashed" />

                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">4</span>
                    <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                      მივიღებთ: <span className="text-xl font-black text-slate-800 font-mono">{nineNum * 10} - {nineNum} = <span className="text-red-500 font-black">{nineNum * 9}</span></span>
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeMethod === 'split_divide' && (
              <motion.div 
                key="div-sec" 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="flex flex-col gap-6"
              >
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    <span>ნაწილ-ნაწილ გაყოფის მეთოდი ➗</span>
                    <Sparkles size={16} className="text-[#38B2AC]" />
                  </h3>
                  <p className="text-xs text-slate-500 font-bold leading-relaxed">
                    ორნიშნა ან სამნიშნა რიცხვების გაყოფა გონებაში იოლდება გასაყოფის სასურველ შესაკრებებად დაშლით, რომლებიც უნაშთოდ იყოფა გამყოფზე.
                  </p>
                </div>

                {/* Input control block */}
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-150 shadow-inner">
                  <div className="flex flex-col gap-1 w-24">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">გასაყოფი</span>
                    <input
                      type="number"
                      min={10}
                      max={999}
                      value={divNum}
                      onChange={e => setDivNum(Math.max(10, Math.min(999, parseInt(e.target.value) || 10)))}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <span className="font-black text-slate-400 text-lg mt-4">:</span>
                  <div className="flex flex-col gap-1 w-20">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">გამყოფი</span>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={divDen}
                      onChange={e => setDivDen(Math.max(2, Math.min(20, parseInt(e.target.value) || 2)))}
                      className="p-2 bg-white rounded-xl border border-slate-250 font-black text-center text-sm shadow-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500 max-w-xs ml-2">
                    <span>აირჩიეთ გასაყოფი და გამყოფი. სასურველია გასაყოფი უნაშთოდ იყოფოდეს გამყოფზე.</span>
                  </div>
                </div>

                {/* Implementation view */}
                {(() => {
                  // Find suitable splits
                  const quotient = Math.floor(divNum / divDen);
                  const rem = divNum % divDen;
                  
                  // Let's decide a split: e.g. round tens or multiple of 10 of divisor
                  let roundedPart = Math.floor(divNum / 10) * 10;
                  if (roundedPart < divDen) {
                    roundedPart = divDen;
                  }
                  
                  // Optimize split specifically for divisor
                  const stepsForSplit = [];
                  for (let d = roundedPart; d >= divDen; d -= 10) {
                    if (d % divDen === 0 && d < divNum) {
                      roundedPart = d;
                      break;
                    }
                  }

                  const remainderPart = divNum - roundedPart;

                  return (
                    <div className="flex flex-col gap-5 bg-[#E6FFFA]/45 p-6 rounded-2.5xl border border-teal-100 shadow-sm relative font-mono">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                        <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                          გვაქვს: <span className="text-xl font-black text-[#2C7A7B] font-mono">{divNum} : {divDen}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                        <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                          დავშალოთ შესაკრებებად: <span className="text-xl font-black text-slate-800 font-mono">({roundedPart} + {remainderPart}) : {divDen}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                        <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                          გავყოთ ცალ-ცალკე: <span className="text-xl font-black text-slate-800 font-mono">({roundedPart} : {divDen}) + ({remainderPart} : {divDen})</span>
                        </span>
                      </div>

                      <div className="w-full h-[1px] bg-teal-200 border-t border-dashed" />

                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#38B2AC] text-white flex items-center justify-center text-[10px] font-bold">4</span>
                        <span className="text-slate-800 text-sm font-extrabold flex items-center gap-1.5">
                          მივიღებთ: <span className="text-xl font-black text-slate-800 font-mono">
                            {(roundedPart / divDen).toFixed(0)} + {(remainderPart / divDen).toFixed(1)} = <span className="text-red-500 font-black">{(divNum / divDen).toFixed(1)}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })()}

              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Practice Sidebar Mini Playground */}
        <div className="lg:col-span-4 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-md text-left flex flex-col justify-between">
          <div>
            <h3 className="text-base font-black text-slate-800 mb-2 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Zap size={16} className="text-[#38B2AC]" />
              <span>სწრაფი ვარჯიში ✏️</span>
            </h3>
            
            <p className="text-xs text-slate-400 font-bold mb-4">
              გამოიყენეთ შესაბამისი მეთოდი და უპასუხეთ რაც შეიძლება სწრაფად!
            </p>

            <div className="bg-slate-50 border border-slate-150 p-4.5 rounded-2xl flex flex-col gap-3.5 mb-4 shadow-3xs">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-left">დავალება</span>
              <p className="font-extrabold text-sm text-slate-800 font-sans leading-normal text-left">
                {practiceQuestion.methodText}
              </p>
              
              <div className="flex items-center gap-2 mt-1">
                <span className="font-black text-lg text-slate-700 font-sans">პასუხი:</span>
                <input
                  type="text"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  value={playAnswer}
                  onChange={e => {
                    setPlayAnswer(e.target.value.replace(/[^0-9]/g, ''));
                    setPlayStatus('none');
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCheckPlay();
                  }}
                  placeholder="?"
                  className="w-20 p-2 text-center border-2 border-slate-200 rounded-xl outline-none focus:border-[#38B2AC] bg-white font-black text-base shadow-sm"
                />
              </div>
            </div>

            {/* Response validation feedback with AnimatePresence */}
            <AnimatePresence mode="wait">
              {playStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-black text-emerald-950 font-sans text-center mb-4 flex items-center gap-2"
                >
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>სწორია! შემდეგი კითხვა ჩაიტვირთება...</span>
                </motion.div>
              )}

              {playStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl text-xs font-black text-rose-950 font-sans text-center mb-4 flex items-center gap-2"
                >
                  <XCircle size={16} className="text-rose-600 shrink-0" />
                  <span>არასწორია. სცადეთ თავიდან</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <div className="flex gap-2">
              <button
                onClick={handleCheckPlay}
                className="flex-1 py-3 bg-[#38B2AC] hover:bg-[#2C7A7B] text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                შემოწმება ✅
              </button>
              <button
                onClick={generateNewPractice}
                className="p-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl cursor-pointer"
                title="ახალი დავალების გამოტოვება"
              >
                <RefreshCcw size={14} className="text-slate-600" />
              </button>
            </div>

            {/* Scorecard display */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 bg-[#E6FFFA]/20 p-3 rounded-xl">
              <span>მოგროვილი ქულა :</span>
              <span className="font-black text-[#2C7A7B] text-sm">{playScore} / {playTotal}</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
