/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, Fragment, useRef } from 'react';
import { toJpeg } from 'html-to-image';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Minus, 
  Trash2, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Square,
  Circle,
  Eye,
  EyeOff,
  Sparkles,
  Link,
  Grid,
  Network
} from 'lucide-react';

interface MultiplesDivisorsVisualsProps {
  isMobileView: boolean;
}

interface MultiplesSimRow {
  id: string;
  num: number;
  times: number;
  color: string;
  shape: 'square' | 'circle';
  showNumbers: boolean;
}

interface DrawNode {
  id: string;
  x: number;
  y: number;
  value: number;
  isPrime: boolean;
}

interface DrawLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const Block = ({ color, isMobileView }: { color: string, isMobileView: boolean }) => (
  <div 
    className="rounded-[1px] shadow-sm border border-white/10" 
    style={{ 
      backgroundColor: color,
      width: isMobileView ? '4px' : '6px',
      height: isMobileView ? '4px' : '6px'
    }} 
  />
);

const TenBlock = ({ color, isMobileView }: { color: string, isMobileView: boolean }) => (
  <div className="flex flex-col gap-[1px] p-[1px] rounded-[2px] bg-black/10 border border-black/10 w-fit shadow-sm">
    {[...Array(10)].map((_, i) => (
      <div 
        key={i} 
        className="rounded-[0.5px] border-[0.5px] border-white/10"
        style={{ 
          backgroundColor: color,
          width: isMobileView ? '4px' : '6px',
          height: isMobileView ? '4px' : '6px',
        }} 
      />
    ))}
  </div>
);

const HundredBlock = ({ color, isMobileView }: { color: string, isMobileView: boolean }) => (
  <div className="grid grid-cols-10 grid-rows-10 gap-[1px] p-[1px] rounded-[4px] bg-black/10 border border-black/10 aspect-square w-fit shadow-sm">
    {[...Array(100)].map((_, i) => (
      <div 
        key={i} 
        className="rounded-[0.5px] border-[0.5px] border-white/10"
        style={{ 
          backgroundColor: color,
          width: isMobileView ? '3px' : '5px',
          height: isMobileView ? '3px' : '5px',
        }} 
      />
    ))}
  </div>
);

export default function MultiplesDivisorsVisuals({ isMobileView }: MultiplesDivisorsVisualsProps) {
  const [visualTab, setVisualTab] = useState<'multiples' | 'common' | 'divisors'>('multiples');
  const [multiplesSubTabSelect, setMultiplesSubTabSelect] = useState<'model' | 'lcm'>('model');
  
  // MULTIPLES TAB STATES
  const [multipleNum, setMultipleNum] = useState<number>(4);
  const [multipleCount, setMultipleCount] = useState<number>(5);
  const [multiplesSubTab, setMultiplesSubTab] = useState<'sim' | 'list' | 'equation'>('sim');
  const [multipleRuleBase, setMultipleRuleBase] = useState<number>(4);
  const [multipleRuleTimes, setMultipleRuleTimes] = useState<number>(3);

  // SIMULATOR STATES
  const [simRows, setSimRows] = useState<MultiplesSimRow[]>([
    { id: '1', num: 4, times: 2, color: '#FF9800', shape: 'square', showNumbers: true }, // orange
    { id: '2', num: 3, times: 3, color: '#E91E63', shape: 'square', showNumbers: true }, // pink
    { id: '3', num: 5, times: 2, color: '#2196F3', shape: 'square', showNumbers: true }  // blue
  ]);
  const [nextSimRowId, setNextSimRowId] = useState<number>(4);

  const handleUpdateRowValue = (id: string, field: 'num' | 'times' | 'shape' | 'showNumbers', val: any) => {
    setSimRows(prev => prev.map(row => {
      if (row.id === id) {
        if (field === 'num') {
          return { ...row, num: Math.max(1, Math.min(20, val)) };
        } else if (field === 'times') {
          return { ...row, times: Math.max(1, Math.min(15, val)) };
        } else if (field === 'shape') {
          return { ...row, shape: val as 'square' | 'circle' };
        } else if (field === 'showNumbers') {
          return { ...row, showNumbers: !!val };
        }
      }
      return row;
    }));
  };

  const handleRemoveSimRow = (id: string) => {
    setSimRows(prev => prev.filter(row => row.id !== id));
  };

  const handleAddSimRow = () => {
    const rainbowColors = [
      '#FF9800', // orange
      '#E91E63', // pink
      '#2196F3', // blue
      '#4CAF50', // green
      '#9C27B0', // purple
      '#38B2AC', // teal
      '#FF3D00'  // red
    ];
    const color = rainbowColors[simRows.length % rainbowColors.length];
    const newId = String(nextSimRowId);
    setNextSimRowId(p => p + 1);

    const newRow: MultiplesSimRow = {
      id: newId,
      num: 4,
      times: 2,
      color,
      shape: 'square',
      showNumbers: true
    };
    setSimRows(prev => [...prev, newRow]);
  };

  // COMMON MULTIPLES STATES
  const [commonNum1, setCommonNum1] = useState<number>(4);
  const [commonNum2, setCommonNum2] = useState<number>(6);

  // DIVISORS TAB STATES
  const [divisorNum, setDivisorNum] = useState<number>(24);
  const [divisorsSubTab, setDivisorsSubTab] = useState<'model' | 'model2' | 'tree' | 'common'>('model');
  const [factorTreeNum, setFactorTreeNum] = useState<number>(24);
  const [commonDivNum1, setCommonDivNum1] = useState<number>(12);
  const [commonDivNum2, setCommonDivNum2] = useState<number>(18);

  const divisorsDownloadRef = useRef<HTMLDivElement>(null);
  const model2DownloadRef = useRef<HTMLDivElement>(null);
  const factorTreeDownloadRef = useRef<HTMLDivElement>(null);
  const factorTreeSvgOnlyRef = useRef<HTMLDivElement>(null);
  const commonDivisorsDownloadRef = useRef<HTMLDivElement>(null);
  const multiplesSimDownloadRef = useRef<HTMLDivElement>(null);
  const multiplesListDownloadRef = useRef<HTMLDivElement>(null);
  const commonMultiplesDownloadRef = useRef<HTMLDivElement>(null);

  const handleDownloadMultiplesSimImage = () => {
    if (multiplesSimDownloadRef.current) {
      toJpeg(multiplesSimDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '900px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
        },
        width: 900,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `jeradebis_simulacia.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading multiples simulation image:', err);
      });
    }
  };

  const handleDownloadMultiplesListImage = () => {
    if (multiplesListDownloadRef.current) {
      toJpeg(multiplesListDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '800px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
        },
        width: 800,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `jeradebi_${multipleNum}_raodenoba_${multipleCount}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading multiples list image:', err);
      });
    }
  };

  const handleDownloadCommonMultiplesImage = () => {
    if (commonMultiplesDownloadRef.current) {
      toJpeg(commonMultiplesDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '800px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
        },
        width: 800,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `saerto_jeradebi_${commonNum1}_da_${commonNum2}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading common multiples image:', err);
      });
    }
  };

  const handleDownloadDivisorsImage = () => {
    if (divisorsDownloadRef.current) {
      toJpeg(divisorsDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '800px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
        },
        width: 800,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `gamkofis_tskvilebi_${divisorNum}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading divisors image:', err);
      });
    }
  };

  const handleDownloadModel2Image = () => {
    if (model2DownloadRef.current) {
      toJpeg(model2DownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '900px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
        },
        width: 900,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `gamkofis_ganlagebebi_${divisorNum}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading model2 image:', err);
      });
    }
  };

  const handleDownloadFactorTreeImage = () => {
    if (factorTreeDownloadRef.current) {
      toJpeg(factorTreeDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '850px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
        },
        width: 850,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `xisebri_diagrama_${factorTreeNum}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading factor tree image:', err);
      });
    }
  };

  const handleDownloadFactorTreeOnlyImage = () => {
    if (factorTreeSvgOnlyRef.current) {
      toJpeg(factorTreeSvgOnlyRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '30px 40px',
          width: '380px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          boxShadow: 'none',
          border: 'none',
        },
        width: 380,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `xisebri_diagrama_mxolod_${factorTreeNum}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading factor tree diagram image:', err);
      });
    }
  };

  const handleDownloadCommonDivisorsImage = () => {
    if (commonDivisorsDownloadRef.current) {
      toJpeg(commonDivisorsDownloadRef.current, {
        backgroundColor: '#ffffff',
        style: {
          borderRadius: '0px',
          padding: '40px',
          width: '900px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
        },
        width: 900,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `saerto_gamkofebi_${commonDivNum1}_${commonDivNum2}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading common divisors image:', err);
      });
    }
  };

  useEffect(() => {
    if (divisorNum >= 2 && divisorNum <= 125) {
      setFactorTreeNum(divisorNum);
    }
  }, [divisorNum]);

  const getDivisors = (val: number) => {
    const divs = [];
    for (let i = 1; i <= val; i++) {
      if (val % i === 0) divs.push(i);
    }
    return divs;
  };

  const divisors = getDivisors(divisorNum);

  const listCount = 12;
  const multiplesA = useMemo(() => Array.from({ length: listCount }, (_, i) => (i + 1) * commonNum1), [commonNum1]);
  const multiplesB = useMemo(() => Array.from({ length: listCount }, (_, i) => (i + 1) * commonNum2), [commonNum2]);
  const commonMultiples = useMemo(() => multiplesA.filter(num => multiplesB.includes(num)), [multiplesA, multiplesB]);

  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
  const lcm = (a: number, b: number): number => (a * b) / (gcd(a, b) || 1);

  const isPrimeNum = (n: number): boolean => {
    if (n <= 1) return false;
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return false;
    }
    return true;
  };

  const getSmallestPrimeFactor = (n: number): number => {
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return i;
    }
    return n;
  };

  const getTreeDepth = (n: number): number => {
    if (n <= 1 || isPrimeNum(n)) return 1;
    const p1 = getSmallestPrimeFactor(n);
    return 1 + getTreeDepth(n / p1);
  };

  const treeLayout = useMemo(() => {
    const nodes: DrawNode[] = [];
    const lines: DrawLine[] = [];
    let idCounter = 0;

    const traverse = (n: number, x: number, y: number, spread: number, depth: number) => {
      const currentId = `node-${idCounter++}`;
      const isP = isPrimeNum(n);
      nodes.push({ id: currentId, x, y, value: n, isPrime: isP });

      if (isP || n <= 1) return;

      const p1 = getSmallestPrimeFactor(n);
      const p2 = n / p1;

      const nextY = y + 65;
      const nextSpread = Math.max(26, spread * 0.55);

      lines.push({
        id: `line-${currentId}-L`,
        x1: x,
        y1: y,
        x2: x - spread,
        y2: nextY
      });
      lines.push({
        id: `line-${currentId}-R`,
        x1: x,
        y1: y,
        x2: x + spread,
        y2: nextY
      });

      traverse(p1, x - spread, nextY, nextSpread, depth + 1);
      traverse(p2, x + spread, nextY, nextSpread, depth + 1);
    };

    const maxLevel = getTreeDepth(factorTreeNum);
    const height = Math.max(180, maxLevel * 65 + 35);

    traverse(factorTreeNum, 175, 25, 58, 0);
    return { nodes, lines, height };
  }, [factorTreeNum]);

  const primeFactorsList = useMemo(() => {
    const factors: number[] = [];
    let temp = factorTreeNum;
    let d = 2;
    while (temp >= 2) {
      if (temp % d === 0) {
        factors.push(d);
        temp /= d;
      } else {
        d++;
      }
    }
    return factors;
  }, [factorTreeNum]);

  return (
    <div className="w-full flex flex-col gap-6 font-sans">
      <div className="flex bg-slate-100 p-1.5 rounded-2xl self-center w-full max-w-xl shadow-sm border border-slate-200">
        <button
          onClick={() => {
            setVisualTab('multiples');
            setMultiplesSubTabSelect('model');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            visualTab === 'multiples' && multiplesSubTabSelect === 'model' ? 'bg-[#38B2AC] text-white shadow-md' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          ვიპოვოთ ჯერადი
        </button>
        <button
          onClick={() => {
            setVisualTab('common');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            visualTab === 'common' ? 'bg-[#38B2AC] text-white shadow-md' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          საერთო ჯერადი
        </button>
        <button
          onClick={() => setVisualTab('divisors')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            visualTab === 'divisors' ? 'bg-[#38B2AC] text-white shadow-md' : 'text-slate-600 hover:text-slate-800'
          }`}
        >
          ვიპოვოთ გამყოფი
        </button>
      </div>

      {visualTab === 'multiples' && (
        <div className="flex bg-slate-100/80 p-1 rounded-2xl self-center w-full max-w-lg shadow-sm border border-slate-200 justify-between gap-1 animate-fade-in">
          <button
            onClick={() => setMultiplesSubTabSelect('model')}
            className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              multiplesSubTabSelect === 'model' ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Sparkles size={16} className={multiplesSubTabSelect === 'model' ? 'text-[#38B2AC]' : 'text-slate-400'} />
            ჯერადების მოდელირება
          </button>
          <button
            onClick={() => setMultiplesSubTabSelect('lcm')}
            className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              multiplesSubTabSelect === 'lcm' ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <Link size={16} className={multiplesSubTabSelect === 'lcm' ? 'text-[#38B2AC]' : 'text-slate-400'} />
            ორი რიცხვის ჯერადი (უსჯ)
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full text-left">
        {visualTab === 'multiples' ? (
          multiplesSubTabSelect === 'model' ? (
            <div className="lg:col-span-12 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl flex flex-col justify-between">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                  <span>ჯერადების მოდელირება</span>
                  <Sparkles size={18} className="text-[#38B2AC]" />
                </h2>

                <div className="flex bg-slate-100 p-1 rounded-2xl self-start w-full md:w-auto max-w-sm mb-6 border border-slate-200 flex-row gap-1">
                  <button
                    onClick={() => setMultiplesSubTab('sim')}
                    className={`flex-1 py-2 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      multiplesSubTab === 'sim' ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold pb-2' : 'text-slate-500 hover:text-[#2C7A7B]'
                    }`}
                  >
                    <Sparkles size={14} className={multiplesSubTab === 'sim' ? 'text-[#38B2AC]' : 'text-slate-400'} />
                    <span>სიმულატორი 🪄</span>
                  </button>
                  <button
                    onClick={() => setMultiplesSubTab('list')}
                    className={`flex-1 py-2 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      multiplesSubTab === 'list' ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold pb-2' : 'text-slate-500 hover:text-[#2C7A7B]'
                    }`}
                  >
                    <span>ჯერადების სია 📋</span>
                  </button>
                </div>
                
                {multiplesSubTab === 'sim' ? (
                  <div className="flex flex-col gap-6 animate-fade-in">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="text-md font-black text-slate-800 mb-1">ჯერადების ინტერაქციული სიმულატორი</h3>
                        <p className="text-xs sm:text-sm text-slate-500 font-bold leading-relaxed max-w-xl">
                          განსაზღვრეთ რიცხვი და მისი ჯერადობა (რამდენჯერ გსურთ აღება). სიმულატორი გამოსახავს შესაბამისი რაოდენობის ფერად ჯგუფებს.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto self-stretch sm:self-auto justify-center sm:justify-end">
                        <button
                          onClick={handleDownloadMultiplesSimImage}
                          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer justify-center flex-1 sm:flex-none"
                        >
                          <Download size={16} className="text-[#38B2AC]" />
                          <span>ჩამოტვირთვა (JPG) 📥</span>
                        </button>
                        <button
                          onClick={handleAddSimRow}
                          className="px-4 py-2.5 bg-[#38B2AC] hover:bg-[#2C7A7B] text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 justify-center flex-1 sm:flex-none"
                        >
                          <Plus size={16} />
                          <span>ახალი რიცხვის დამატება</span>
                        </button>
                      </div>
                    </div>

                    <div ref={multiplesSimDownloadRef} className="flex flex-col gap-5 mt-2 bg-white rounded-2.5xl p-4 border border-slate-150 shadow-xs">
                      {simRows.map((row) => {
                        const result = row.times * row.num;
                        return (
                          <motion.div
                            key={row.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex flex-col gap-5 p-5 bg-slate-50 border border-slate-150 rounded-[24px] shadow-sm hover:shadow-md transition-all items-start relative w-full"
                          >
                            <button
                              onClick={() => handleRemoveSimRow(row.id)}
                              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer border border-slate-200 bg-white"
                              title="რიგის წაშლა"
                            >
                              <Trash2 size={16} />
                            </button>

                            <div className="flex flex-wrap items-center gap-4 shrink-0 w-full bg-white p-4 rounded-2xl border border-slate-200 shadow-sm pr-12">
                              <div className="flex flex-col gap-1 text-left">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">რიცხვი</span>
                                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'num', row.num - 1)}
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 cursor-pointer text-xs"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center font-black text-slate-700 text-xs">
                                    {row.num}
                                  </span>
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'num', row.num + 1)}
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 cursor-pointer text-xs"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-col gap-1 text-left">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">რამდენჯერ</span>
                                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'times', row.times - 1)}
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 cursor-pointer text-xs"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center font-black text-slate-700 text-xs">
                                    {row.times}
                                  </span>
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'times', row.times + 1)}
                                    className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 cursor-pointer text-xs"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-col gap-1 text-left">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ფორმა</span>
                                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200 h-[38px]">
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'shape', 'square')}
                                    className={`px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-extrabold transition-all cursor-pointer ${
                                      (row.shape || 'square') === 'square'
                                        ? 'bg-[#38B2AC] text-white shadow-sm'
                                        : 'bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-100'
                                    }`}
                                  >
                                    <Square size={11} />
                                    <span>კვადრატი</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'shape', 'circle')}
                                    className={`px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-extrabold transition-all cursor-pointer ${
                                      row.shape === 'circle'
                                        ? 'bg-[#38B2AC] text-white shadow-sm'
                                        : 'bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-100'
                                    }`}
                                  >
                                    <Circle size={11} />
                                    <span>წრე</span>
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-col gap-1 text-left">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">რიცხვები</span>
                                <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200 h-[38px]">
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'showNumbers', true)}
                                    className={`px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-extrabold transition-all cursor-pointer ${
                                      row.showNumbers !== false
                                        ? 'bg-emerald-500 text-white shadow-sm'
                                        : 'bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-100'
                                    }`}
                                  >
                                    <Eye size={11} />
                                    <span>ჩართე</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateRowValue(row.id, 'showNumbers', false)}
                                    className={`px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-extrabold transition-all cursor-pointer ${
                                      row.showNumbers === false
                                        ? 'bg-slate-500 text-white shadow-sm'
                                        : 'bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-100 border border-slate-100'
                                    }`}
                                  >
                                    <EyeOff size={11} />
                                    <span>გამორთე</span>
                                  </button>
                                </div>
                              </div>

                              <div 
                                className="flex items-center justify-center h-[34px] px-3 rounded-lg font-black text-xs shrink-0 self-end select-none shadow-inner border border-black/5"
                                style={{ 
                                  backgroundColor: row.color + '18', 
                                  color: row.color,
                                }}
                              >
                                {row.times}-ჯერ {row.num} = {result}
                              </div>
                            </div>

                            <div className="flex-grow flex flex-wrap gap-4 items-center justify-start min-w-0 w-full p-1">
                              {Array.from({ length: row.times }).map((_, gIdx) => {
                                return (
                                  <div 
                                    key={gIdx}
                                    className="flex flex-col gap-1 animate-fade-in shrink-0 text-left"
                                  >
                                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 px-0.5">
                                      <span>ჯგუფი {gIdx + 1}</span>
                                      <span style={{ color: row.color }} className="font-mono">+{row.num}</span>
                                    </div>

                                    {row.shape === 'circle' ? (
                                      <div 
                                        className="flex flex-wrap bg-white rounded-xl border p-1 shadow-sm hover:scale-[1.03] hover:shadow-md transition-all cursor-pointer min-w-[70px] min-h-[38px] justify-center items-center gap-1"
                                        style={{ borderColor: `${row.color}35` }}
                                      >
                                        {Array.from({ length: row.num }).map((_, cIdx) => {
                                          const absoluteNum = gIdx * row.num + cIdx + 1;
                                          const isMultipleEnd = (cIdx + 1) === row.num;
                                          return (
                                            <div
                                              key={cIdx}
                                              className="flex items-center justify-center font-mono select-none w-6.5 h-6.5 rounded-full text-[10px] font-black shrink-0 shadow-sm border border-black/5"
                                              style={{ 
                                                backgroundColor: isMultipleEnd ? row.color : `${row.color}a0`,
                                                color: '#000000',
                                              }}
                                            >
                                              {row.showNumbers !== false ? absoluteNum : ''}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <div 
                                        className="flex bg-white rounded-xl overflow-hidden border p-0.5 shadow-sm hover:scale-[1.03] hover:shadow-md transition-all cursor-pointer min-w-[70px] justify-center items-center"
                                        style={{ borderColor: `${row.color}45`, height: '36px' }}
                                      >
                                        {Array.from({ length: row.num }).map((_, cIdx) => {
                                          const absoluteNum = gIdx * row.num + cIdx + 1;
                                          const isMultipleEnd = (cIdx + 1) === row.num;
                                          return (
                                            <div
                                              key={cIdx}
                                              className="flex items-center justify-center font-mono select-none px-1.5 h-full text-[10px] font-black border-r last:border-r-0 border-white/25 shrink-0"
                                              style={{ 
                                                backgroundColor: isMultipleEnd ? row.color : `${row.color}aa`,
                                                color: '#000000',
                                                minWidth: '24px',
                                              }}
                                            >
                                              {row.showNumbers !== false ? absoluteNum : ''}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </motion.div>
                        );
                      })}

                      {simRows.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[24px] text-center gap-4">
                          <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto">
                            <Sparkles size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-700 text-base mb-1">სიმულატორი ცარიელია</h3>
                            <p className="text-sm text-slate-400 max-w-sm mx-auto">
                              დაამატეთ ახალი რიცხვი, რათა დაიწყოთ ჯერადების მოდელირება და ვიზუალური შესწავლა
                            </p>
                          </div>
                          <button
                            onClick={handleAddSimRow}
                            className="px-5 py-2.5 bg-[#38B2AC] hover:bg-[#2C7A7B] text-white font-extrabold text-sm rounded-xl shadow-sm transition-all hover:scale-105 cursor-pointer flex items-center gap-2 mx-auto"
                          >
                            <Plus size={16} />
                            <span>დაამატე ახალი რიცხვი</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : multiplesSubTab === 'list' ? (
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <p className="text-sm text-slate-500 font-bold max-w-2xl leading-relaxed text-left">
                        <strong>ჯერადი</strong> არის რიცხვი, რომელიც მოცემულ რიცხვზე იყოფა უნაშთოდ. შეიყვანეთ სასურველი რიცხვი, რათა დაინახოთ მისი ჯერადები ფერადი ბლოკების ჯგუფების სახით.
                      </p>
                      <button
                        onClick={handleDownloadMultiplesListImage}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch sm:self-auto justify-center"
                      >
                        <Download size={16} className="text-[#38B2AC]" />
                        <span>ჩამოტვირთვა (JPG) 📥</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-[24px] border border-slate-100">
                      <div className="flex flex-col gap-2 text-left animate-none">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი (N)</label>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setMultipleNum(p => Math.max(1, p - 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={multipleNum}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) setMultipleNum(Math.max(1, Math.min(50, val)));
                            }}
                            className="flex-grow p-2 rounded-xl border-2 border-slate-200 outline-none text-center font-black text-md bg-white text-slate-800"
                          />
                          <button
                            onClick={() => setMultipleNum(p => Math.min(50, p + 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold">მინ: 1, მაქს: 50</span>
                      </div>

                      <div className="flex flex-col gap-2 text-left animate-none">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">ჯერადების რაოდენობა</label>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setMultipleCount(p => Math.max(1, p - 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={12}
                            value={multipleCount}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) setMultipleCount(Math.max(1, Math.min(12, val)));
                            }}
                            className="flex-grow p-2 rounded-xl border-2 border-slate-200 outline-none text-center font-black text-md bg-white text-slate-800"
                          />
                          <button
                            onClick={() => setMultipleCount(p => Math.min(12, p + 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold">მინ: 1, მაქს: 12</span>
                      </div>
                    </div>

                    <div ref={multiplesListDownloadRef} className="flex flex-col gap-4 mt-2 bg-white rounded-2.5xl p-6 border border-slate-150 shadow-xs">
                      <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3 rounded-2xl shadow-xs w-fit mx-auto select-none mb-2 text-center">
                        <h3 className="text-sm sm:text-md font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                          <span className="text-red-600 font-extrabold font-mono text-xl sm:text-2xl">{multipleNum}</span>
                          -ის ჯერადები ({multipleCount} ჯერადი)
                        </h3>
                      </div>

                      <div className="flex flex-col gap-4 max-h-[420px] overflow-y-auto pr-2 text-left">
                        {[...Array(multipleCount)].map((_, i) => {
                          const k = i + 1;
                          const result = k * multipleNum;
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className="flex flex-col gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-left"
                            >
                              <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center justify-between text-left">
                                <div className="bg-white border border-teal-100 rounded-xl px-4 py-2 flex items-center gap-2 shadow-sm shrink-0">
                                  <span className="text-xs text-slate-400 font-bold font-mono">#{k}</span>
                                  <span className="font-extrabold text-slate-600 text-sm">{k} × {multipleNum} = </span>
                                  <span className="font-black text-[#2C7A7B] text-md">{result}</span>
                                </div>
                                <div className="text-xs text-slate-400 font-extrabold bg-[#E6FFFA]/55 p-1 px-3 border border-teal-50/70 rounded-full">
                                  {result} იყოფა {multipleNum}-ზე უნაშთოდ
                                </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-2.5 items-center mt-1">
                                {[...Array(k)].map((_, gIdx) => (
                                  <div 
                                    key={gIdx} 
                                    className="flex gap-[3px] p-1.5 bg-white border border-slate-200 rounded-xl shadow-sm hover:scale-105 transition-all"
                                  >
                                    {[...Array(multipleNum)].map((_, bIdx) => {
                                      const colorsPalette = [
                                        '#38B2AC', '#3182CE', '#D69E2E', '#319795', '#DD6B20', '#E53E3E', '#805AD5'
                                      ];
                                      const selectedBgColor = colorsPalette[gIdx % colorsPalette.length];
                                      return (
                                        <div
                                          key={bIdx}
                                          className="w-[10px] h-[10px] rounded-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] border border-black/10 shrink-0"
                                          style={{ backgroundColor: selectedBgColor }}
                                        />
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setMultipleRuleBase(multipleNum);
                          setMultipleRuleTimes(3);
                          setMultiplesSubTab('equation');
                        }}
                        className="px-6 py-3 bg-[#38B2AC] hover:bg-[#2C7A7B] text-white font-extrabold rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
                      >
                        <span>შემდეგი ბიჯი</span>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6 text-left">
                    <p className="text-sm text-slate-500 font-bold max-w-2xl leading-relaxed">
                      <strong>ინტერაქციული გამრავლების მოდელი</strong> — გამოთვალეთ ჯერადი გამრავლების სახით! განსაზღვრეთ ბაზა და ჯერადობა (ზომა):
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-[24px] border border-slate-100">
                      <div className="flex flex-col gap-2 text-left">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{multipleRuleBase}-ის ჯერადი</label>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setMultipleRuleBase(p => Math.max(1, p - 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={multipleRuleBase}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) setMultipleRuleBase(Math.max(1, Math.min(20, val)));
                            }}
                            className="flex-grow p-2 rounded-xl border-2 border-slate-200 outline-none text-center font-black text-md bg-white text-slate-800"
                          />
                          <button
                            onClick={() => setMultipleRuleBase(p => Math.min(20, p + 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold">ბაზისური ზომა (1-20)</span>
                      </div>

                      <div className="flex flex-col gap-2 text-left">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">ჯერადობა (რამდენჯერ)</label>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setMultipleRuleTimes(p => Math.max(1, p - 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={multipleRuleTimes}
                            onChange={e => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) setMultipleRuleTimes(Math.max(1, Math.min(10, val)));
                            }}
                            className="flex-grow p-2 rounded-xl border-2 border-slate-200 outline-none text-center font-black text-md bg-white text-slate-800"
                          />
                          <button
                            onClick={() => setMultipleRuleTimes(p => Math.min(10, p + 1))}
                            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold">ჯგუფების რაოდენობა (1-10)</span>
                      </div>
                    </div>

                    <div className="bg-teal-50 border border-teal-100 p-5 rounded-2xl flex flex-col gap-2 text-center shadow-sm">
                      <span className="text-sm font-bold text-slate-600">მიღებული გამრავლების წესი:</span>
                      <span className="text-3xl font-black text-[#2C7A7B] tracking-tight">
                        {multipleRuleTimes} × {multipleRuleBase} = {multipleRuleTimes * multipleRuleBase}
                      </span>
                      <span className="text-xs text-slate-500 font-extrabold mt-1">
                        ანუ {multipleRuleBase}-ის ჯერადი {multipleRuleTimes}-ჯერ არის {multipleRuleTimes * multipleRuleBase}
                      </span>
                    </div>

                    <div className="flex flex-col gap-4 mt-2 max-h-[300px] overflow-y-auto pr-2">
                      {[...Array(multipleRuleTimes)].map((_, i) => (
                        <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm text-left">
                          <span className="text-xs font-black text-[#2C7A7B] bg-teal-100/50 p-1 px-3 border border-teal-100 rounded-full">
                            ჯგუფი #{i + 1}
                          </span>
                          <div className="flex gap-[3.5px] p-2 bg-white rounded-xl border border-slate-200 shadow-inner">
                            {[...Array(multipleRuleBase)].map((_, bIdx) => (
                              <div 
                                key={bIdx}
                                className="w-4.5 h-4.5 rounded-md shadow-inner border border-black/10 transition-all hover:scale-110"
                                style={{ backgroundColor: '#38B2AC' }}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-slate-400 font-extrabold">{multipleRuleBase} უჯრა</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-start pt-4 border-t border-slate-100">
                      <button
                        onClick={() => setMultiplesSubTab('list')}
                        className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold rounded-2xl border border-slate-200 transition-all active:scale-95 flex items-center gap-2 cursor-pointer animate-none"
                      >
                        <ChevronLeft size={16} />
                        <span><strong>უკან</strong> (სიის ნახვა)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="lg:col-span-12 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl text-left flex flex-col justify-between animate-fade-in">
              <div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                      <span>ორი რიცხვის ჯერადი (უსჯ)</span>
                    </h2>
                    <p className="text-sm text-slate-500 font-bold max-w-2xl leading-relaxed text-left">
                      იპოვეთ ორი სხვადასხვა რიცხვის საერთო ჯერადი! შეიყვანეთ მნიშვნელობები და საერთო ჯერადები მონიშნული იქნება <strong>ყვითელი ფერით</strong>.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadCommonMultiplesImage}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch md:self-auto justify-center"
                  >
                    <Download size={16} className="text-[#38B2AC]" />
                    <span>နახაზის ჩამოტვირთვა (JPG) 📥</span>
                  </button>
                </div>

                <div ref={commonMultiplesDownloadRef} className="bg-white p-6 rounded-[28px] flex flex-col gap-6 w-full">
                  <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3 rounded-2xl shadow-xs w-fit mx-auto select-none mb-1 text-center">
                    <h3 className="text-sm sm:text-md font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                      <span className="text-teal-600 font-extrabold font-mono text-xl">{commonNum1}</span>
                      -ისა და 
                      <span className="text-teal-600 font-extrabold font-mono text-xl">{commonNum2}</span>
                      -ის საერთო ჯერადები
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-[20px] border border-slate-100 mb-2 max-w-md text-left">
                    <div className="flex flex-col gap-1.5 text-left">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 1</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={commonNum1}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) setCommonNum1(Math.max(1, Math.min(20, val)));
                        }}
                        className="p-2.5 rounded-xl border-2 border-slate-200 font-black text-center text-md bg-white text-slate-750 outline-none w-full"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 text-left">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 2</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={commonNum2}
                        onChange={e => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) setCommonNum2(Math.max(1, Math.min(20, val)));
                        }}
                        className="p-2.5 rounded-xl border-2 border-slate-200 font-black text-center text-md bg-white text-slate-750 outline-none w-full"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 text-left">
                    <div className="flex flex-col gap-2.5">
                      <span className="text-sm sm:text-md font-black text-slate-800 tracking-tight block mb-1.5 text-left">
                        <span className="text-slate-900 font-extrabold">{commonNum1}-ის ჯერადები</span> <span className="text-slate-500 font-bold text-xs font-sans">({listCount} ჯერადი)</span>:
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {multiplesA.map((num, i) => {
                          const isCommon = commonMultiples.includes(num);
                          return (
                            <span
                              key={`mA-${i}`}
                              className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all duration-300 shadow-sm ${
                                isCommon
                                  ? 'bg-[#FFD54F] border-[#FFCA28] text-amber-950 font-black scale-105 shadow-md'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {num}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 mt-2 text-left">
                      <span className="text-sm sm:text-md font-black text-slate-800 tracking-tight block mb-1.5">
                        <span className="text-slate-900 font-extrabold">{commonNum2}-ის ჯერადები</span> <span className="text-slate-500 font-bold text-xs font-sans">({listCount} ჯერადი)</span>:
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {multiplesB.map((num, i) => {
                          const isCommon = commonMultiples.includes(num);
                          return (
                            <span
                              key={`mB-${i}`}
                              className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all duration-300 shadow-sm ${
                                isCommon
                                  ? 'bg-[#FFD54F] border-[#FFCA28] text-amber-950 font-black scale-105 shadow-md'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {num}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 bg-[#FFD54F]/20 border border-[#FFD54F] p-4.5 rounded-2xl flex items-center gap-3.5 shadow-sm max-w-xl text-left">
                    <div className="w-11 h-11 shrink-0 bg-[#FFD54F] rounded-full flex items-center justify-center text-amber-950 text-lg font-black shadow-inner">
                      ★
                    </div>
                    <div>
                      <div className="text-xs font-black text-amber-900 uppercase tracking-widest text-left">საერთო მინიმუმი:</div>
                      <div className="text-base font-black text-amber-950 leading-tight">
                        უმცირესი საერთო ჯერადი (უსჯ) = {lcm(commonNum1, commonNum2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        ) : visualTab === 'common' ? (
          <div className="lg:col-span-12 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl text-left flex flex-col justify-between animate-fade-in animate-none">
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                    <span>ორი რიცხვის ჯერადი (უსჯ)</span>
                  </h2>
                  <p className="text-sm text-slate-500 font-bold max-w-2xl leading-relaxed text-left">
                    იპოვეთ ორი სხვადასხვა რიცხვის საერთო ჯერადი! შეიყვანეთ მნიშვნელობები და საერთო ჯერადები მონიშნული იქნება <strong>ყვითელი ფერით</strong>.
                  </p>
                </div>
                <button
                  onClick={handleDownloadCommonMultiplesImage}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch md:self-auto justify-center"
                >
                  <Download size={16} className="text-[#38B2AC]" />
                  <span>ნახაზის ჩამოტვირთვა (JPG) 📥</span>
                </button>
              </div>

              <div ref={commonMultiplesDownloadRef} className="bg-white p-6 rounded-[28px] flex flex-col gap-6">
                <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3 rounded-2xl shadow-xs w-fit mx-auto select-none mb-1 text-center">
                  <h3 className="text-sm sm:text-md font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                    <span className="text-teal-600 font-extrabold font-mono text-xl">{commonNum1}</span>
                    -ისა და 
                    <span className="text-teal-600 font-extrabold font-mono text-xl">{commonNum2}</span>
                    -ის საერთო ჯერადები
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-[20px] border border-slate-100 mb-2 max-w-md">
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 1</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={commonNum1}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val)) setCommonNum1(Math.max(1, Math.min(20, val)));
                      }}
                      className="p-2.5 rounded-xl border-2 border-slate-200 font-black text-center text-md bg-white text-slate-800 outline-none w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1 text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">რიცხვი 2</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={commonNum2}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val)) setCommonNum2(Math.max(1, Math.min(20, val)));
                      }}
                      className="p-2.5 rounded-xl border-2 border-slate-200 font-black text-center text-md bg-white text-slate-800 outline-none w-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4 text-left">
                  <div className="flex flex-col gap-2.5">
                    <span className="text-sm sm:text-md font-black text-slate-800 tracking-tight block mb-1.5">
                      <span className="text-slate-900 font-extrabold">{commonNum1}-ის ჯერადები</span> <span className="text-slate-500 font-bold text-xs font-sans">({listCount} ჯერადი)</span>:
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {multiplesA.map((num, i) => {
                        const isCommon = commonMultiples.includes(num);
                        return (
                          <span
                            key={`mA-${i}`}
                            className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all duration-300 shadow-sm ${
                              isCommon
                                ? 'bg-[#FFD54F] border-[#FFCA28] text-amber-950 font-black scale-105 shadow-md'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            {num}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 mt-2">
                    <span className="text-sm sm:text-md font-black text-slate-800 tracking-tight block mb-1.5">
                      <span className="text-slate-900 font-extrabold">{commonNum2}-ის ჯერადები</span> <span className="text-slate-500 font-bold text-xs font-sans">({listCount} ჯერადი)</span>:
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {multiplesB.map((num, i) => {
                        const isCommon = commonMultiples.includes(num);
                        return (
                          <span
                            key={`mB-${i}`}
                            className={`px-3 py-1.5 text-xs font-black rounded-xl border transition-all duration-300 shadow-sm ${
                              isCommon
                                ? 'bg-[#FFD54F] border-[#FFCA28] text-amber-950 font-black scale-105 shadow-md'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            {num}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 bg-[#FFD54F]/20 border border-[#FFD54F] p-4.5 rounded-2xl flex items-center gap-3.5 shadow-sm max-w-xl text-left">
                  <div className="w-11 h-11 shrink-0 bg-[#FFD54F] rounded-full flex items-center justify-center text-amber-950 text-lg font-black shadow-inner">
                    ★
                  </div>
                  <div>
                    <div className="text-xs font-black text-amber-900 uppercase tracking-wider text-left">საერთო მინიმუმი:</div>
                    <div className="text-base font-black text-amber-950 leading-tight">
                      უმცირესი საერთო ჯერადი (უსჯ) = {lcm(commonNum1, commonNum2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-12 bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl text-left flex flex-col gap-6 animate-fade-in animate-none">
            <div className="flex flex-wrap bg-slate-100/85 p-1 rounded-2xl self-center w-full max-w-2xl shadow-sm border border-slate-200 justify-between gap-1 mb-2">
              <button
                onClick={() => setDivisorsSubTab('model')}
                className={`flex-1 min-w-[105px] py-2.5 px-2 rounded-xl font-bold text-xs sm:text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  divisorsSubTab === 'model'
                    ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Grid size={15} className={divisorsSubTab === 'model' ? 'text-[#38B2AC]' : 'text-slate-400'} />
                <span>მოდელირება 1</span>
              </button>
              <button
                onClick={() => setDivisorsSubTab('model2')}
                className={`flex-1 min-w-[105px] py-2.5 px-2 rounded-xl font-bold text-xs sm:text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  divisorsSubTab === 'model2'
                    ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Grid size={15} className={divisorsSubTab === 'model2' ? 'text-[#38B2AC]' : 'text-slate-400'} />
                <span>მოდელი 2</span>
              </button>
              <button
                onClick={() => setDivisorsSubTab('tree')}
                className={`flex-1 min-w-[115px] py-2.5 px-2 rounded-xl font-bold text-xs sm:text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  divisorsSubTab === 'tree'
                    ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Network size={15} className={divisorsSubTab === 'tree' ? 'text-[#38B2AC]' : 'text-slate-400'} />
                <span>ხისებრი დიაგრამა</span>
              </button>
              <button
                onClick={() => setDivisorsSubTab('common')}
                className={`flex-1 min-w-[115px] py-2.5 px-2 rounded-xl font-bold text-xs sm:text-xs md:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  divisorsSubTab === 'common'
                    ? 'bg-white text-[#2C7A7B] shadow-sm font-extrabold'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Circle size={15} className={divisorsSubTab === 'common' ? 'text-[#38B2AC]' : 'text-slate-400'} />
                <span>საერთო გამყოფი</span>
              </button>
            </div>

            {divisorsSubTab === 'model' ? (
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                    <span>გამყოფების მოდელირება 1</span>
                    <Grid size={18} className="text-[#38B2AC]" />
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold leading-relaxed max-w-xl">
                    <strong>გამყოფი</strong> არის რიცხვი, რომელზეც მოცემული რიცხვი იყოფა უნაშთოდ.
                  </p>
                </div>
                <button
                  onClick={handleDownloadDivisorsImage}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch md:self-auto justify-center"
                >
                  <Download size={16} className="text-[#38B2AC]" />
                  <span>ნახაზის ჩამოტვირთვა (JPG) 📥</span>
                </button>
              </div>
            ) : divisorsSubTab === 'model2' ? (
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                    <span>მოდელი 2</span>
                    <Grid size={18} className="text-[#38B2AC]" />
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold leading-relaxed max-w-xl">
                    რიცხვის წარმოდგენა რიგებისა და სვეტების სახით (ჰორიზონტალური და ვერტიკალური ბადეები).
                  </p>
                </div>
                <button
                  onClick={handleDownloadModel2Image}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch md:self-auto justify-center"
                >
                  <Download size={16} className="text-[#38B2AC]" />
                  <span>ნახაზის ჩამოტვირთვა (JPG) 📥</span>
                </button>
              </div>
            ) : divisorsSubTab === 'tree' ? (
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                    <span>ხისებრი დიაგრამა</span>
                    <Network size={18} className="text-[#38B2AC]" />
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold leading-relaxed max-w-xl">
                    რიცხვის დაშლა მარტივ მამრავლებად ხისებრი მოდელის საშუალებით. მარტივი მამრავლები მონიშნულია მწვანედ 🟢
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 shrink-0 self-stretch md:self-auto justify-center">
                  <button
                    onClick={handleDownloadFactorTreeImage}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer justify-center"
                  >
                    <Download size={15} className="text-[#38B2AC]" />
                    <span>სრული ბარათი 📥</span>
                  </button>
                  <button
                    onClick={handleDownloadFactorTreeOnlyImage}
                    className="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-[#2C7A7B] font-extrabold text-xs sm:text-sm rounded-xl border border-teal-200 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer justify-center"
                  >
                    <Network size={15} className="text-[#38B2AC]" />
                    <span>მხოლოდ დიაგრამა 📥</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-[#1D4044] mb-2 flex items-center gap-2">
                    <span>საერთო გამყოფები</span>
                    <Circle size={18} className="text-[#38B2AC]" />
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-bold leading-relaxed max-w-xl font-sans">
                    ორი რიცხვის საერთო გამყოფების პოვნა, მათი მონიშვნა ჩამონათვალში და გადაკვეთის ვიზუალიზაცია ვენის დიაგრამის საშუალებით.
                  </p>
                </div>
                <button
                  onClick={handleDownloadCommonDivisorsImage}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm rounded-xl border border-slate-250 shadow-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer shrink-0 self-stretch md:self-auto justify-center"
                >
                  <Download size={16} className="text-[#38B2AC]" />
                  <span>ნახაზის ჩამოტვირთვა (JPG) 📥</span>
                </button>
              </div>
            )}

            {divisorsSubTab !== 'common' && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="flex flex-col gap-1.5 shrink-0 text-left">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">შეიყვანეთ რიცხვი</span>
                  <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-250 shadow-sm">
                    <button
                      onClick={() => setDivisorNum(p => Math.max(1, p - 1))}
                      className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={125}
                      value={divisorNum}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val)) setDivisorNum(Math.max(1, Math.min(125, val)));
                      }}
                      className="w-16 p-1 bg-transparent border-0 outline-none text-center font-black text-md text-slate-800 font-mono"
                    />
                    <button
                      onClick={() => setDivisorNum(p => Math.min(125, p + 1))}
                      className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 flex-grow font-sans">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">სწრაფი არჩევანი</span>
                  <div className="flex flex-wrap gap-2">
                    {[6, 12, 18, 24, 30, 36, 48].map(preset => (
                      <button
                        key={preset}
                        onClick={() => setDivisorNum(preset)}
                        className={`px-3.5 py-2 rounded-lg font-black text-xs transition-all border cursor-pointer ${
                          divisorNum === preset
                            ? 'bg-[#38B2AC] border-[#2C7A7B] text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-605 hover:bg-slate-50'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {divisorsSubTab === 'model' ? (
              <div className="flex flex-col gap-6 w-full">
                <div className="flex flex-wrap items-center gap-3 py-1 px-2 border-b border-slate-100 text-left">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">ყველა გამყოფი:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {divisors.map(d => (
                      <span key={d} className="bg-teal-50 border border-teal-200 text-[#2C7A7B] font-black font-mono text-xs px-3.5 py-0.5 rounded-full shadow-sm">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full flex justify-center bg-slate-100/35 p-4 sm:p-8 rounded-3xl border border-dashed border-slate-200">
                  <div 
                    ref={divisorsDownloadRef}
                    className="bg-white p-6 sm:p-10 rounded-2.5xl border border-slate-100/80 w-full max-w-4xl mx-auto flex flex-col gap-10 shadow-sm"
                  >
                    <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3.5 rounded-2xl shadow-xs w-fit mx-auto select-none">
                      <h3 className="text-xl sm:text-2xl font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                        <span className="text-red-600 font-extrabold font-mono text-2xl sm:text-3xl">{divisorNum}</span>
                        -ის გამყოფი წყვილები
                      </h3>
                    </div>

                    <div className="flex flex-col gap-6 text-left">
                      {(() => {
                        const divisorPairs = [];
                        for (let i = 1; i <= Math.sqrt(divisorNum); i++) {
                          if (divisorNum % i === 0) {
                            divisorPairs.push({ a: i, b: divisorNum / i });
                          }
                        }

                        const divisorRowStyles = [
                          { text: 'text-[#10B981]', bg: 'bg-[#10B981]15', squareBg: '#10B981', squareBorder: 'border-emerald-700/20' },
                          { text: 'text-[#3282f6]', bg: 'bg-[#3b82f6]15', squareBg: '#3B82F6', squareBorder: 'border-[#2563EB]/20' },
                          { text: 'text-[#f59e0b]', bg: 'bg-[#f59e0b]15', squareBg: '#F59E0B', squareBorder: 'border-[#D97706]/20' },
                          { text: 'text-[#8B5CF6]', bg: 'bg-[#8B5CF6]15', squareBg: '#8B5CF6', squareBorder: 'border-[#7C3AED]/20' },
                          { text: 'text-[#EF4444]', bg: 'bg-[#ef4444]15', squareBg: '#EF4444', squareBorder: 'border-[#DC2626]/20' },
                          { text: 'text-[#0D9488]', bg: 'bg-[#009688]15', squareBg: '#009688', squareBorder: 'border-[#0F766E]/20' }
                        ];

                        return divisorPairs.map((pair, pIdx) => {
                          const { a, b } = pair;
                          const style = divisorRowStyles[pIdx % divisorRowStyles.length];

                          const squareSize = b > 50 ? '4px' : b > 30 ? '7px' : b > 15 ? '11px' : '15px';
                          const gapSize = b > 30 ? 'gap-[1.5px]' : 'gap-[2.5px]';

                          return (
                            <motion.div
                              key={`${a}-${b}`}
                              className="flex flex-col md:flex-row items-center justify-start gap-4 md:gap-8 p-4 bg-[#FAFAFA] rounded-2.5xl border border-slate-100 hover:shadow-xs transition-all w-full text-left"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: pIdx * 0.05 }}
                            >
                              <div className="flex items-center text-lg sm:text-2xl font-black text-slate-800 gap-1.5 whitespace-nowrap min-w-[190px] pl-2 font-mono select-none">
                                <span className={`${style.text}`}>{a}</span>
                                <span className="text-slate-400 font-medium font-sans">×</span>
                                <span className="text-slate-850 font-extrabold">{b}</span>
                                <span className="text-slate-400 font-medium font-sans">=</span>
                                <span className={`${style.text}`}>{divisorNum}</span>
                              </div>

                              <div className="flex-grow flex items-center md:justify-start overflow-x-auto w-full py-1">
                                <div 
                                  className={`grid ${gapSize} p-2 rounded-xl border shadow-inner max-w-full w-fit`}
                                  style={{
                                    gridTemplateColumns: `repeat(${b}, ${squareSize})`,
                                    backgroundColor: style.bg,
                                    borderColor: style.squareBg + '2F'
                                  }}
                                >
                                  {[...Array(divisorNum)].map((_, sIdx) => {
                                    return (
                                      <div
                                        key={sIdx}
                                        className={`rounded-[2.5px] border ${style.squareBorder} shrink-0`}
                                        style={{
                                          width: squareSize,
                                          height: squareSize,
                                          backgroundColor: style.squareBg,
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            </motion.div>
                          );
                        });
                      })()}
                    </div>

                    <div className="mt-4 pt-6 border-t border-slate-150 flex flex-col items-center justify-center text-center select-none">
                      <div className="bg-[#FFFDF2]/65 border border-[#F6E05E]/60 px-6 py-4 rounded-2xl max-w-2xl shadow-xs">
                        <p className="text-base sm:text-lg font-black text-slate-800 font-sans leading-relaxed text-center">
                          <span className="text-red-650 font-extrabold font-mono text-lg sm:text-2xl">{divisorNum}</span>-ის გამყოფებია:{" "}
                          <span className="font-mono text-[#2C7A7B] font-extrabold bg-white border border-slate-200 rounded-lg px-2.5 py-0.5 shadow-3xs inline-block ml-1">
                            {divisors.join(', ')}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : divisorsSubTab === 'model2' ? (
              <div className="flex flex-col gap-6 w-full">
                <div className="flex flex-wrap items-center gap-3 py-1 px-2 border-b border-slate-100 text-left">
                  <span className="text-[11px] font-black text-slate-400">ყველა გამყოფი:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {divisors.map(d => (
                      <span key={d} className="bg-teal-50 border border-teal-200 text-[#2C7A7B] font-black font-mono text-xs px-3.5 py-0.5 rounded-full shadow-sm">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-full flex justify-center bg-slate-100/35 p-4 sm:p-8 rounded-3xl border border-dashed border-slate-200">
                  <div 
                    ref={model2DownloadRef}
                    className="bg-white p-6 sm:p-10 rounded-2.5xl border border-slate-100/80 w-full max-w-4xl mx-auto flex flex-col gap-10 shadow-sm"
                  >
                    <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3.5 rounded-2xl shadow-xs w-fit mx-auto select-none text-center">
                      <h3 className="text-xl sm:text-2xl font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                        <span className="text-teal-600 font-extrabold font-mono text-2xl sm:text-3xl">{divisorNum}</span>
                        -ის განლაგების ვარიანტები (მოდელი 2)
                      </h3>
                    </div>

                    {(() => {
                      const divisorPairs = [];
                      for (let i = 1; i <= Math.sqrt(divisorNum); i++) {
                        if (divisorNum % i === 0) {
                          divisorPairs.push({ a: i, b: divisorNum / i });
                        }
                      }

                      const model2Colors = [
                        { fill: '#3b82f6', border: '#2563eb' },
                        { fill: '#ef4444', border: '#dc2626' },
                        { fill: '#10b981', border: '#057857' },
                        { fill: '#8b5cf6', border: '#6d28d9' },
                        { fill: '#f59e0b', border: '#b45309' }
                      ];

                      return (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mt-2 justify-items-center">
                          {divisorPairs.map((pair, pIdx) => {
                            const { a, b } = pair;
                            const style = model2Colors[pIdx % model2Colors.length];

                            const W = a + b + 3;
                            const H_svg = b + 2;
                            const S = 12;

                            return (
                              <motion.div
                                key={`${a}-${b}`}
                                className="bg-white p-5 rounded-2.5xl border border-slate-150 hover:shadow-md transition-all flex flex-col items-center gap-4 w-full select-none text-center"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: pIdx * 0.05 }}
                              >
                                <div className="text-center font-sans">
                                  <div className="text-[#1D4044] font-black text-lg sm:text-xl font-mono mb-1">
                                    {a} × {b} და {b} × {a}
                                  </div>
                                  <div className="text-xs text-slate-500 font-extrabold tracking-wide">
                                    {a} სტრიქონი, თითოში {b} უჯრა და {b} სტრიქონი, თითოში {a} უჯრა
                                  </div>
                                </div>

                                <div className="w-full flex justify-center py-2 bg-[#fcfdfe] rounded-xl border border-slate-100 p-2 shadow-inner">
                                  <svg
                                    width={W * S}
                                    height={H_svg * S}
                                    viewBox={`0 0 ${W * S} ${H_svg * S}`}
                                    className="w-full max-w-full h-auto overflow-visible"
                                  >
                                    {Array.from({ length: W + 1 }).map((_, col) => (
                                      <line
                                        key={`v-${col}`}
                                        x1={col * S}
                                        y1={0}
                                        x2={col * S}
                                        y2={H_svg * S}
                                        stroke="#AED8F2"
                                        strokeWidth="0.8"
                                      />
                                    ))}

                                    {Array.from({ length: H_svg + 1 }).map((_, row) => (
                                      <line
                                        key={`h-${row}`}
                                        x1={0}
                                        y1={row * S}
                                        x2={W * S}
                                        y2={row * S}
                                        stroke="#AED8F2"
                                        strokeWidth="0.8"
                                      />
                                    ))}

                                    <rect
                                      x={1 * S}
                                      y={1 * S}
                                      width={b * S}
                                      height={a * S}
                                      fill={style.fill}
                                      fillOpacity={0.7}
                                      stroke={style.border}
                                      strokeWidth="1.5"
                                      rx="2"
                                    />

                                    <rect
                                      x={(b + 2) * S}
                                      y={1 * S}
                                      width={a * S}
                                      height={b * S}
                                      fill={style.fill}
                                      fillOpacity={0.7}
                                      stroke={style.border}
                                      strokeWidth="1.5"
                                      rx="2"
                                    />

                                    <rect
                                      x={0}
                                      y={0}
                                      width={W * S}
                                      height={H_svg * S}
                                      fill="none"
                                      stroke="#63B3ED"
                                      strokeWidth="1.5"
                                      rx="3"
                                    />

                                    <rect
                                      x={(1 + b / 2) * S - 18}
                                      y={(1 + a / 2) * S - 8}
                                      width={36}
                                      height={16}
                                      fill="#ffffff"
                                      rx="4"
                                      className="shadow-3xs border border-slate-200"
                                    />
                                    <text
                                      x={(1 + b / 2) * S}
                                      y={(1 + a / 2) * S}
                                      dy=".35em"
                                      textAnchor="middle"
                                      fill="#1E293B"
                                      className="text-[9px] font-black font-mono"
                                    >
                                      {a}×{b}
                                    </text>

                                    <rect
                                      x={(b + 2 + a / 2) * S - 18}
                                      y={(1 + b / 2) * S - 8}
                                      width={36}
                                      height={16}
                                      fill="#ffffff"
                                      rx="4"
                                      className="shadow-3xs border border-slate-200"
                                    />
                                    <text
                                      x={(b + 2 + a / 2) * S}
                                      y={(1 + b / 2) * S}
                                      dy=".35em"
                                      textAnchor="middle"
                                      fill="#1E293B"
                                      className="text-[9px] font-black font-mono"
                                    >
                                      {b}×{a}
                                    </text>
                                  </svg>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    <div className="mt-4 pt-6 border-t border-slate-150 flex flex-col items-center justify-center text-center select-none">
                      <div className="bg-[#FFFDF2]/65 border border-[#F6E05E]/60 px-6 py-4 rounded-2xl max-w-2xl shadow-xs">
                        <p className="text-base sm:text-lg font-black text-[#1D4044] font-sans leading-relaxed text-center">
                          <span className="text-teal-650 font-extrabold font-mono text-lg sm:text-2xl">{divisorNum}</span>-ის გამყოფებია:{" "}
                          <span className="font-mono text-[#2C7A7B] font-extrabold bg-white border border-slate-200 rounded-lg px-2.5 py-0.5 shadow-3xs inline-block ml-1">
                            {divisors.join(', ')}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : divisorsSubTab === 'tree' ? (
              <div className="flex flex-col gap-6 w-full animate-fade-in text-center">
                <div className="w-full flex justify-center bg-slate-100/35 p-4 sm:p-8 rounded-3xl border border-dashed border-slate-200">
                  <div
                    ref={factorTreeDownloadRef}
                    className="bg-white p-6 sm:p-10 rounded-2.5xl border border-slate-100/80 w-full max-w-4xl mx-auto flex flex-col gap-8 shadow-sm text-center"
                  >
                    <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3.5 rounded-2xl shadow-xs w-fit mx-auto select-none mb-2 text-center">
                      <h3 className="text-xl sm:text-2xl font-black text-[#5A4312] flex items-center justify-center gap-1.5">
                        <span className="text-teal-600 font-extrabold font-mono text-2xl sm:text-3xl">{divisorNum}</span>-ის მარტივ მამრავლებად დაშლა
                      </h3>
                    </div>

                    {divisorNum <= 1 ? (
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 max-w-md mx-auto text-center shadow-xs">
                        <p className="text-md font-black text-amber-800 leading-relaxed text-center mx-auto">
                          ⚠️ რიცხვი <span className="font-mono text-xl text-red-655">1</span> არც მარტივია და არც შედგენილი!
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-8 w-full items-center justify-center text-center">
                        <div ref={factorTreeSvgOnlyRef} className="relative mx-auto flex justify-center py-6 bg-slate-50 border border-slate-100/80 rounded-3xl w-full max-w-sm sm:max-w-md shadow-inner mb-2 overflow-hidden">
                          <svg
                            width="350"
                            height={treeLayout.height}
                            viewBox={`0 0 350 ${treeLayout.height}`}
                            className="overflow-visible"
                          >
                            {treeLayout.lines.map((ln) => (
                              <line
                                key={ln.id}
                                x1={ln.x1}
                                y1={ln.y1}
                                x2={ln.x2}
                                y2={ln.y2}
                                stroke="#94A3B8"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeDasharray="1, 1"
                              />
                            ))}

                            {treeLayout.nodes.map((nd) => {
                              return (
                                <g key={nd.id} transform={`translate(${nd.x}, ${nd.y})`}>
                                  {nd.isPrime && (
                                    <circle
                                      r="20"
                                      fill="#10B981"
                                      opacity="0.25"
                                      className="animate-ping"
                                      style={{ animationDuration: '3.5s' }}
                                    />
                                  )}
                                  <circle
                                    r="17"
                                    fill={nd.isPrime ? '#10B981' : '#F1F5F9'}
                                    stroke={nd.isPrime ? '#047857' : '#94A3B8'}
                                    strokeWidth="2.5"
                                    className="shadow-xs cursor-default hover:scale-110 transition-all select-none"
                                  />
                                  <text
                                    dy=".3em"
                                    textAnchor="middle"
                                    className={`text-sm font-black font-mono select-none ${
                                      nd.isPrime ? 'fill-black' : 'fill-slate-800'
                                    }`}
                                  >
                                    {nd.value}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>

                        <div className="bg-emerald-50/50 border border-emerald-100 rounded-2.5xl p-6 sm:p-8 w-full max-w-2xl shadow-sm text-center">
                          <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-4 text-center">
                            რიცხვის დაშლა მარტივ მამამრავლებად:
                          </h4>

                          <div className="flex flex-wrap items-center justify-center gap-2 mt-2 select-none">
                            <span className="text-xl sm:text-2xl font-black text-slate-800 font-mono mr-1.5">{divisorNum} =</span>
                            {primeFactorsList.map((factor, fIdx) => (
                              <Fragment key={fIdx}>
                                {fIdx > 0 && <span className="text-slate-400 text-lg sm:text-xl font-bold font-sans">×</span>}
                                <div className="w-10 h-10 rounded-full bg-emerald-500 border-2 border-emerald-600 text-white flex items-center justify-center text-sm font-black font-mono shadow-xs transform hover:scale-110 transition-all">
                                  {factor}
                                </div>
                              </Fragment>
                            ))}
                          </div>

                          <div className="mt-6 pt-5 border-t border-emerald-100 flex flex-col items-center justify-center gap-3">
                            {(() => {
                              const factorCounts = {} as Record<number, number>;
                              primeFactorsList.forEach(v => {
                                factorCounts[v] = (factorCounts[v] || 0) + 1;
                              });

                              return (
                                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center">
                                  <div className="text-xs sm:text-sm font-bold text-slate-600">
                                    ხარისხების სახით:
                                  </div>
                                  <div className="flex bg-white px-4 py-2 border border-emerald-200/60 rounded-xl items-center gap-1.5 shadow-3xs">
                                    <span className="text-md font-black text-slate-800 font-mono">{divisorNum} = </span>
                                    {Object.entries(factorCounts).map(([base, count], idx) => (
                                      <Fragment key={base}>
                                        {idx > 0 && <span className="text-slate-400 font-bold mx-0.5">×</span>}
                                        <span className="font-mono font-black text-md text-[#2C7A7B]">
                                          {base}
                                          {count > 1 && (
                                            <span className="text-red-500 font-extrabold text-sm align-top ml-0.5" style={{ position: 'relative', top: '-0.3em' }}>
                                              {count}
                                            </span>
                                          )}
                                        </span>
                                      </Fragment>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}

                            <p className="text-xs text-slate-500 font-semibold leading-relaxed max-w-md mt-2 text-center">
                              <strong>დაშლის ხის</strong> ბოლოებში მიღებული მწვანე რგოლები არის {divisorNum}-ის მარტივი მამრავლები.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-6 w-full animate-fade-in text-left">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 bg-teal-50/40 p-6 rounded-2xl border border-teal-100/70 text-left">
                  <div className="flex flex-wrap items-center gap-6 flex-grow">
                    <div className="flex flex-col gap-1.5 shrink-0 text-left">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-sans">რიცხვი A</span>
                      <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-250 shadow-sm">
                        <button
                          onClick={() => setCommonDivNum1(p => Math.max(1, p - 1))}
                          className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={150}
                          value={commonDivNum1}
                          onChange={e => {
                            const val = parseInt(e.target.value);
                            if (!isNaN(val)) setCommonDivNum1(Math.max(1, Math.min(150, val)));
                          }}
                          className="w-16 p-1 bg-transparent border-0 outline-none text-center font-black text-md text-slate-800 font-mono"
                        />
                        <button
                          onClick={() => setCommonDivNum1(p => Math.min(150, p + 1))}
                          className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <span className="text-xl font-bold text-slate-400 self-end mb-3 shrink-0">&</span>

                    <div className="flex flex-col gap-1.5 shrink-0 text-left">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-sans">რიცხვი B</span>
                      <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-250 shadow-sm">
                        <button
                          onClick={() => setCommonDivNum2(p => Math.max(1, p - 1))}
                          className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={150}
                          value={commonDivNum2}
                          onChange={e => {
                            const val = parseInt(e.target.value);
                            if (!isNaN(val)) setCommonDivNum2(Math.max(1, Math.min(150, val)));
                          }}
                          className="w-16 p-1 bg-transparent border-0 outline-none text-center font-black text-md text-slate-800 font-mono"
                        />
                        <button
                          onClick={() => setCommonDivNum2(p => Math.min(150, p + 1))}
                          className="w-9 h-9 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shadow-sm cursor-pointer text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 flex-grow font-sans min-w-[200px] text-left">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">სწრაფი წყვილები</span>
                      <div className="flex flex-wrap gap-2 text-left">
                        {[
                          { a: 12, b: 18 },
                          { a: 8, b: 12 },
                          { a: 15, b: 20 },
                          { a: 24, b: 36 }
                        ].map((pair, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => {
                              setCommonDivNum1(pair.a);
                              setCommonDivNum2(pair.b);
                            }}
                            className={`px-3 py-1.5 rounded-lg font-black text-xs transition-all border cursor-pointer font-mono ${
                              commonDivNum1 === pair.a && commonDivNum2 === pair.b
                                ? 'bg-[#38B2AC] border-[#2C7A7B] text-white shadow-sm'
                                : 'bg-white border-slate-200 text-slate-605 hover:bg-slate-50'
                            }`}
                          >
                            {pair.a} & {pair.b}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="w-full flex justify-center bg-slate-100/35 p-4 sm:p-8 rounded-3xl border border-dashed border-slate-200">
                  <div
                    ref={commonDivisorsDownloadRef}
                    className="bg-white p-6 sm:p-10 rounded-2.5xl border border-slate-100/80 w-full max-w-4xl mx-auto flex flex-col gap-8 shadow-sm text-left"
                  >
                    <div className="bg-[#FFFDF2] border border-[#F6E05E] px-8 py-3.5 rounded-2xl shadow-xs w-fit mx-auto select-none text-center">
                      <h3 className="text-xl sm:text-2xl font-black text-[#5A4312] flex flex-wrap items-center justify-center gap-1.5">
                        <span className="text-blue-600 font-extrabold font-mono text-2xl sm:text-3xl">{commonDivNum1}</span>
                        <span>და</span>
                        <span className="text-rose-600 font-extrabold font-mono text-2xl sm:text-3xl">{commonDivNum2}</span>
                        <span>-ის საერთო გამყოფები</span>
                      </h3>
                    </div>

                    {(() => {
                      const divsA = getDivisors(commonDivNum1);
                      const divsB = getDivisors(commonDivNum2);
                      const commonDivs = divsA.filter(d => divsB.includes(d));

                      return (
                        <div className="flex flex-col gap-6 text-left">
                          <div className="p-5 bg-blue-50/30 border border-blue-100 rounded-2xl text-left">
                            <h4 className="text-xs font-black text-blue-800 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                              <span>რიცხვი {commonDivNum1}-ის გამყოფები:</span>
                            </h4>
                            <div className="flex flex-wrap gap-2.5">
                              {divsA.map(d => {
                                const isCommon = commonDivs.includes(d);
                                return (
                                  <div
                                    key={d}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm font-mono transition-all transform shadow-xs ${
                                      isCommon
                                        ? 'bg-[#E6FFFA] text-[#006666] border-2 border-[#14B8A6] font-black scale-110'
                                        : 'bg-white text-slate-655 border border-slate-202'
                                    }`}
                                  >
                                    {d}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="p-5 bg-rose-50/30 border border-rose-100 rounded-2xl text-left">
                            <h4 className="text-xs font-black text-rose-800 uppercase tracking-widest mb-3 flex items-center gap-1.5 font-sans">
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                              <span>რიცხვი {commonDivNum2}-ის გამყოფები:</span>
                            </h4>
                            <div className="flex flex-wrap gap-2.5">
                              {divsB.map(d => {
                                const isCommon = commonDivs.includes(d);
                                return (
                                  <div
                                    key={d}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm font-mono transition-all transform shadow-xs ${
                                      isCommon
                                        ? 'bg-[#E6FFFA] text-[#006666] border-2 border-[#14B8A6] font-black scale-110'
                                        : 'bg-white text-slate-655 border border-slate-202'
                                    }`}
                                  >
                                    {d}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-teal-50/40 border border-teal-150 p-5 rounded-2xl flex items-center gap-4">
                              <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center text-white text-xl font-black shadow-md shrink-0">
                                ✓
                              </div>
                              <div>
                                <span className="text-[10px] font-black text-teal-800 uppercase tracking-widest">საერთო გამყოფები:</span>
                                <p className="text-lg font-black text-slate-800 font-mono mt-0.5 leading-none">
                                  {commonDivs.join(', ')}
                                </p>
                              </div>
                            </div>
                            <div className="bg-[#FFFDF2] border border-[#F6E05E] p-5 rounded-2xl flex items-center gap-4">
                              <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center text-white text-xl font-black shadow-md shrink-0">
                                👑
                              </div>
                              <div>
                                <span className="text-[10px] font-black text-amber-800 uppercase tracking-widest">უდიდესი საერთო გამყოფი (უსგ):</span>
                                <p className="text-xl font-black text-amber-955 font-mono mt-0.5 leading-none">
                                  უსგ({commonDivNum1}, {commonDivNum2}) = {gcd(commonDivNum1, commonDivNum2)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-col items-center">
                            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest text-center mb-6 font-sans">
                              ვენის დიაგრამა (გამყოფთა თანაკვეთა)
                            </h4>

                            {(() => {
                              const onlyA = divsA.filter(d => !divsB.includes(d));
                              const onlyB = divsB.filter(d => !divsA.includes(d));
                              const intersection = commonDivs;

                              return (
                                <div className="relative w-full max-w-[540px] bg-slate-50/50 p-4 border border-slate-100 rounded-3xl select-none">
                                  <svg viewBox="0 0 540 320" className="w-full h-auto max-w-[540px] mx-auto overflow-visible">
                                    <circle
                                      cx="195"
                                      cy="160"
                                      r="125"
                                      fill="#EFF6FF"
                                      fillOpacity="0.7"
                                      stroke="#3B82F6"
                                      strokeWidth="3.5"
                                      strokeDasharray="4,4"
                                    />

                                    <circle
                                      cx="345"
                                      cy="160"
                                      r="125"
                                      fill="#FFF1F2"
                                      fillOpacity="0.7"
                                      stroke="#F43F5E"
                                      strokeWidth="3.5"
                                      strokeDasharray="4,4"
                                    />

                                    <text x="110" y="50" textAnchor="middle" fill="#1D4ED8" fontWeight="900" fontSize="13" className="font-sans">
                                      {commonDivNum1}-ის გამყოფები
                                    </text>
                                    <text x="430" y="50" textAnchor="middle" fill="#BE1233" fontWeight="900" fontSize="13" className="font-sans">
                                      {commonDivNum2}-ის გამყოფები
                                    </text>
                                    <text x="270" y="32" textAnchor="middle" fill="#0D9488" fontWeight="900" fontSize="12" className="font-sans tracking-wide">
                                      თანაკვეთა (საერთო)
                                    </text>

                                    <foreignObject x="90" y="70" width="105" height="180">
                                      <div className="flex flex-wrap gap-1.5 justify-center items-center content-center h-full p-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                                        {onlyA.map(item => (
                                          <span
                                            key={item}
                                            className="bg-blue-100 border border-blue-300 text-blue-800 font-extrabold font-mono text-xs px-2 py-1 rounded-lg shadow-3xs"
                                          >
                                            {item}
                                          </span>
                                        ))}
                                        {onlyA.length === 0 && (
                                          <span className="text-[10px] font-bold text-slate-400 italic font-sans animate-none bg-transparent">ცარიელია</span>
                                        )}
                                      </div>
                                    </foreignObject>

                                    <foreignObject x="345" y="70" width="105" height="180">
                                      <div className="flex flex-wrap gap-1.5 justify-center items-center content-center h-full p-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                                        {onlyB.map(item => (
                                          <span
                                            key={item}
                                            className="bg-rose-100 border border-rose-300 text-rose-800 font-extrabold font-mono text-xs px-2 py-1 rounded-lg shadow-3xs"
                                          >
                                            {item}
                                          </span>
                                        ))}
                                        {onlyB.length === 0 && (
                                          <span className="text-[10px] font-bold text-slate-400 italic font-sans bg-transparent">ცარიელია</span>
                                        )}
                                      </div>
                                    </foreignObject>

                                    <foreignObject x="225" y="65" width="90" height="200">
                                      <div className="flex flex-wrap gap-1.5 justify-center items-center content-center h-full p-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                                        {intersection.map(item => (
                                          <span
                                            key={item}
                                            className="bg-teal-500 border border-teal-600 text-white font-black font-mono text-xs px-2.5 py-1.5 rounded-xl shadow-2xs transform scale-105"
                                          >
                                            {item}
                                          </span>
                                        ))}
                                      </div>
                                    </foreignObject>
                                  </svg>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
