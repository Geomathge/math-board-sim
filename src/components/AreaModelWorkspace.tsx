/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { toJpeg } from 'html-to-image';
import { motion, AnimatePresence } from 'motion/react';
import { Columns, Grid, Square, Divide, Download, Calculator, Sparkles } from 'lucide-react';

interface AreaModelWorkspaceProps {
  isMobileView: boolean;
}

interface PastelColor {
  id: string;
  name: string;
  fill: string;
  stroke: string;
  text: string;
  darkText: string;
}

const pastelColorsList: PastelColor[] = [
  { id: 'blue', name: 'ცისფერი', fill: '#E0F2FE', stroke: '#0284C7', text: '#0369A1', darkText: '#0C4A6E' },
  { id: 'green', name: 'მწვანე', fill: '#DCFCE7', stroke: '#16A34A', text: '#15803D', darkText: '#064E3B' },
  { id: 'red', name: 'მოწითალო', fill: '#FEE2E2', stroke: '#DC2626', text: '#B91C1C', darkText: '#7F1D1D' },
  { id: 'orange', name: 'ნარინჯისფერი', fill: '#FFEDD5', stroke: '#EA580C', text: '#C2410C', darkText: '#7C2D12' },
  { id: 'yellow', name: 'ყვითელი', fill: '#FEF9C3', stroke: '#CA8A04', text: '#A16207', darkText: '#713F12' }
];

const getPastelColor = (id: string): PastelColor => {
  return pastelColorsList.find(c => c.id === id) || pastelColorsList[0];
};

export default function AreaModelWorkspace({ isMobileView }: AreaModelWorkspaceProps) {
  const [subMode, setSubMode] = useState<'single_split' | 'grid' | 'area' | 'division'>('single_split');
  const [showNumbers, setShowNumbers] = useState<boolean>(true);
  
  const [num1Str, setNum1Str] = useState<string>('12');
  const [num2Str, setNum2Str] = useState<string>('19');

  const [renderedN1, setRenderedN1] = useState<number>(12);
  const [renderedN2, setRenderedN2] = useState<number>(19);

  const [isGenerated, setIsGenerated] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States for single_split mode
  const [splitDimension, setSplitDimension] = useState<'num1' | 'num2'>('num2');
  const [num1SplitType, setNum1SplitType] = useState<'add' | 'sub'>('add');
  const [num1SplitA, setNum1SplitA] = useState<number>(10);
  const [num1SplitB, setNum1SplitB] = useState<number>(2);
  const [num2SplitType, setNum2SplitType] = useState<'add' | 'sub'>('sub');
  const [num2SplitA, setNum2SplitA] = useState<number>(20);
  const [num2SplitB, setNum2SplitB] = useState<number>(1);
  const [splitColorA, setSplitColorA] = useState<string>('blue');
  const [splitColorB, setSplitColorB] = useState<string>('yellow');
  const [isSplitSeparated, setIsSplitSeparated] = useState<boolean>(false);

  // States for division mode
  const [divSplitA, setDivSplitA] = useState<number>(300);
  const [divSplitB, setDivSplitB] = useState<number>(75);

  const formatNumber = (num: number) => num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  const renderCellFormula = (
    x: number,
    y: number,
    w: number,
    h: number,
    fact1: number | string,
    fact2: number | string,
    result: number,
    rightBoundaryOfCanvas: number,
    textColor: string,
    subtractedText: boolean = false,
    withWhiteBg: boolean = false
  ) => {
    if (!showNumbers) return null;

    const formattedRes = formatNumber(result);
    const factorLine = (fact2 === "" || fact2 === undefined)
      ? `${fact1}`
      : `${fact1} × ${fact2}`;

    const equationStr = `${factorLine} = ${formattedRes}`;
    const fitsInternal = subtractedText ? (w >= 90 && h >= 35) : (w >= 90 && h >= 25);

    if (fitsInternal) {
      if (subtractedText) {
        if (withWhiteBg) {
          const pillW = Math.max(w - 6, 120);
          return (
            <g>
              <rect x={x + w / 2 - pillW / 2} y={y + h / 2 - 20} width={pillW} height={40} fill="white" fillOpacity={0.88} rx={6} />
              <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle" fill={textColor} fontSize={12} fontWeight="black">აკლდება:</text>
              <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fill={textColor} fontSize={12} fontWeight="black">{factorLine} = {formattedRes}</text>
            </g>
          );
        } else {
          return (
            <g>
              <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle" fill={textColor} fontSize={12} fontWeight="black">აკლდება:</text>
              <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fill={textColor} fontSize={12} fontWeight="black">{factorLine} = {formattedRes}</text>
            </g>
          );
        }
      } else {
        if (withWhiteBg) {
          const pillW = Math.min(w - 6, 98);
          return (
            <g>
              <rect x={x + w / 2 - pillW / 2} y={y + h / 2 - 10} width={pillW} height={20} fill="white" fillOpacity={0.88} rx={6} />
              <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fill={textColor} fontSize={13} fontWeight="black">{factorLine} = {formattedRes}</text>
            </g>
          );
        } else {
          return (
            <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fill={textColor} fontSize={13} fontWeight="black">{factorLine} = {formattedRes}</text>
          );
        }
      }
    } else {
      const textX = rightBoundaryOfCanvas + 30;
      const arrowStartX = rightBoundaryOfCanvas + 22;
      const arrowEndX = rightBoundaryOfCanvas + 2;
      const arrowY = y + h / 2;

      return (
        <g>
          <path d={`M ${arrowStartX} ${arrowY} L ${arrowEndX} ${arrowY} M ${arrowEndX + 6} ${arrowY - 4} L ${arrowEndX} ${arrowY} L ${arrowEndX + 6} ${arrowY + 4}`} stroke={textColor} strokeWidth={1.8} fill="none" />
          {subtractedText ? (
            <>
              <text x={textX} y={arrowY - 4} textAnchor="start" fill={textColor} fontSize={13} fontWeight="black">აკლდება:</text>
              <text x={textX} y={arrowY + 13} textAnchor="start" fill={textColor} fontSize={13} fontWeight="black">{factorLine} = {formattedRes}</text>
            </>
          ) : (
            <text x={textX} y={arrowY + 5} textAnchor="start" fill={textColor} fontSize={13} fontWeight="black">{equationStr}</text>
          )}
        </g>
      );
    }
  };

  const handlePreset = (n1: number, n2: number) => {
    setNum1Str(n1.toString());
    setNum2Str(n2.toString());
    setRenderedN1(n1);
    setRenderedN2(n2);
    setIsGenerated(true);
    setErrorMsg(null);
    setIsSplitSeparated(false);
  };

  const handleDownloadImage = () => {
    let svgId = '';
    let modeName = '';
    if (subMode === 'single_split') {
      svgId = 'model-single-split-svg';
      modeName = 'single-split';
    } else if (subMode === 'grid') {
      svgId = 'model-grid-svg';
      modeName = 'grid-model';
    } else if (subMode === 'area') {
      svgId = 'model-area-svg';
      modeName = 'area-model';
    } else if (subMode === 'division') {
      svgId = 'model-division-svg';
      modeName = 'division-model';
    }

    const svgElement = document.getElementById(svgId);
    if (!svgElement) {
      alert('ვერ მოიძებნა მოდელის ნახაზი');
      return;
    }

    const isDiv = subMode === 'division';
    const symbolStr = isDiv ? 'div' : 'x';

    toJpeg(svgElement, {
      backgroundColor: '#ffffff',
      style: {
        backgroundColor: '#ffffff',
        borderRadius: '0px',
      },
      quality: 0.98,
      pixelRatio: 3,
    })
    .then((dataUrl) => {
      const link = document.createElement('a');
      link.download = `model-${renderedN1}${symbolStr}${renderedN2}-${modeName}.jpg`;
      link.href = dataUrl;
      link.click();
    })
    .catch((err) => {
      console.error('Error downloading SVG image:', err);
    });
  };

  const handleBuild = () => {
    setErrorMsg(null);
    const n1 = parseInt(num1Str);
    const n2 = parseInt(num2Str);

    if (isNaN(n1) || isNaN(n2) || n1 <= 0 || n2 <= 0) {
      setErrorMsg('გთხოვთ შეიყვანოთ დადებითი მთელი რიცხვები');
      setIsGenerated(false);
      return;
    }

    if (subMode === 'single_split') {
      if (n1 > 40 || n2 > 40) {
        setErrorMsg('საწყის რეჟიმში რიცხვები არ უნდა აღემატებოდეს 40-ს');
        setIsGenerated(false);
        return;
      }
    } else if (subMode === 'grid') {
      if (n1 > 40 || n2 > 40) {
        setErrorMsg('უჯრებიან რეჟიმში რიცხვები არ უნდა აღემატებოდეს 40-ს');
        setIsGenerated(false);
        return;
      }
    } else if (subMode === 'division') {
      if (n1 > 9999 || n2 > 999) {
        setErrorMsg('გაყოფის რეჟიმში გასაყოფი არ უნდა აღემატებოდეს 9999-ს, ხოლო გამყოფი - 999-ს');
        setIsGenerated(false);
        return;
      }
      if (n1 < n2) {
        setErrorMsg('გასაყოფი არ შეიძლება იყოს გამყოფზე ნაკლები');
        setIsGenerated(false);
        return;
      }
    } else {
      if (n1 > 9999 || n2 > 9999) {
        setErrorMsg('ფართობის რეჟიმში რიცხვები არ უნდა აღემატებოდეს 9999-ს');
        setIsGenerated(false);
        return;
      }
    }

    setRenderedN1(n1);
    setRenderedN2(n2);
    setIsGenerated(true);
    setIsSplitSeparated(false);
  };

  const getDefaultsForSplit = (num: number, _type: 'add' | 'sub') => {
    if (_type === 'add') {
      if (num <= 10) {
        const a = Math.floor(num / 2) || 1;
        return [a, num - a];
      } else {
        const a = Math.floor(num / 10) * 10;
        return [a, num - a];
      }
    } else {
      if (num < 10) {
        return [10, 10 - num];
      } else {
        const roundedUp = Math.ceil(num / 10) * 10;
        if (roundedUp === num) {
          return [num + 10, 10];
        }
        return [roundedUp, roundedUp - num];
      }
    }
  };

  useEffect(() => {
    const [defA, defB] = getDefaultsForSplit(renderedN2, num2SplitType);
    setNum2SplitA(defA);
    setNum2SplitB(defB);
    setIsSplitSeparated(false);
  }, [renderedN2, num2SplitType]);

  useEffect(() => {
    const [defA, defB] = getDefaultsForSplit(renderedN1, num1SplitType);
    setNum1SplitA(defA);
    setNum1SplitB(defB);
    setIsSplitSeparated(false);
  }, [renderedN1, num1SplitType]);

  const handleSplitAChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val <= 0) return;
    if (num2SplitType === 'add') {
      if (val >= renderedN2) return;
      setNum2SplitA(val);
      setNum2SplitB(renderedN2 - val);
    } else {
      if (val <= renderedN2) return;
      setNum2SplitA(val);
      setNum2SplitB(val - renderedN2);
    }
    setIsSplitSeparated(false);
  };

  const handleSplitBChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val < 0) return;
    if (num2SplitType === 'add') {
      if (val >= renderedN2 || val === 0) return;
      setNum2SplitB(val);
      setNum2SplitA(renderedN2 - val);
    } else {
      setNum2SplitB(val);
      setNum2SplitA(renderedN2 + val);
    }
    setIsSplitSeparated(false);
  };

  const handleSplit1AChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val <= 0) return;
    if (num1SplitType === 'add') {
      if (val >= renderedN1) return;
      setNum1SplitA(val);
      setNum1SplitB(renderedN1 - val);
    } else {
      if (val <= renderedN1) return;
      setNum1SplitA(val);
      setNum1SplitB(val - renderedN1);
    }
    setIsSplitSeparated(false);
  };

  const handleSplit1BChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val < 0) return;
    if (num1SplitType === 'add') {
      if (val >= renderedN1 || val === 0) return;
      setNum1SplitB(val);
      setNum1SplitA(renderedN1 - val);
    } else {
      setNum1SplitB(val);
      setNum1SplitA(renderedN1 + val);
    }
    setIsSplitSeparated(false);
  };

  const getDefaultsForDivision = (dividend: number, divisor: number): [number, number] => {
    if (dividend <= divisor) {
      return [dividend, 0];
    }
    const hundreds = Math.floor(dividend / 100) * 100;
    if (hundreds > 0 && hundreds < dividend && hundreds % divisor === 0) {
      return [hundreds, dividend - hundreds];
    }
    const tens = Math.floor(dividend / 10) * 10;
    if (tens > 0 && tens < dividend && tens % divisor === 0) {
      return [tens, dividend - tens];
    }
    for (let factor of [100, 10]) {
      const step = divisor * factor;
      if (step > 0 && step < dividend) {
        const val = Math.floor(dividend / step) * step;
        if (val > 0 && val < dividend) {
          return [val, dividend - val];
        }
      }
    }
    const half = Math.floor(dividend / 2);
    const closestMultiple = Math.floor(half / divisor) * divisor;
    if (closestMultiple > 0 && closestMultiple < dividend) {
      return [closestMultiple, dividend - closestMultiple];
    }
    return [Math.floor(dividend / 2), dividend - Math.floor(dividend / 2)];
  };

  const handleDivSplitAChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val <= 0) return;
    if (val >= renderedN1) return;
    setDivSplitA(val);
    setDivSplitB(renderedN1 - val);
  };

  const handleDivSplitBChange = (valStr: string) => {
    const val = parseInt(valStr);
    if (isNaN(val) || val < 0) return;
    if (val >= renderedN1) return;
    setDivSplitB(val);
    setDivSplitA(renderedN1 - val);
  };

  useEffect(() => {
    if (subMode === 'division') {
      const [a, b] = getDefaultsForDivision(renderedN1, renderedN2);
      setDivSplitA(a);
      setDivSplitB(b);
    }
  }, [renderedN1, renderedN2, subMode]);

  const handleSubModeChange = (mode: 'single_split' | 'grid' | 'area' | 'division') => {
    setSubMode(mode);
    setErrorMsg(null);
    setIsSplitSeparated(false);
    if (mode === 'single_split') {
      setNum1Str('12');
      setNum2Str('19');
      setRenderedN1(12);
      setRenderedN2(19);
    } else if (mode === 'grid') {
      setNum1Str('15');
      setNum2Str('12');
      setRenderedN1(15);
      setRenderedN2(12);
    } else if (mode === 'area') {
      setNum1Str('125');
      setNum2Str('34');
      setRenderedN1(125);
      setRenderedN2(34);
    } else { 
      setNum1Str('375');
      setNum2Str('5');
      setRenderedN1(375);
      setRenderedN2(5);
    }
    setIsGenerated(true);
  };

  const W = renderedN1;
  const H = renderedN2;
  const W_tens = W >= 10 ? Math.floor(W / 10) * 10 : 0;
  const W_ones = W % 10;
  const H_tens = H >= 10 ? Math.floor(H / 10) * 10 : 0;
  const H_ones = H % 10;

  const gridScale = useMemo(() => {
    return Math.min(380 / W, 290 / H, 18);
  }, [W, H]);

  const getExpandedDigits = (num: number) => {
    const digits = num.toString().split('').map(Number);
    const len = digits.length;
    return digits
      .map((digit, index) => {
        const placeValue = Math.pow(10, len - 1 - index);
        const val = digit * placeValue;
        return { value: val, label: val.toString() };
      })
      .filter(item => item.value > 0);
  };

  const parts1 = useMemo(() => getExpandedDigits(renderedN1), [renderedN1]);
  const parts2 = useMemo(() => getExpandedDigits(renderedN2), [renderedN2]);

  const getColWidth = (val: number) => {
    if (val >= 1000) return 110;
    if (val >= 100) return 90;
    if (val >= 10) return 75;
    return 65;
  };
  const getRowHeight = (val: number) => {
    if (val >= 1000) return 80;
    if (val >= 100) return 70;
    if (val >= 10) return 60;
    return 50;
  };

  const colWidths = useMemo(() => parts1.map(p => getColWidth(p.value)), [parts1]);
  const rowHeights = useMemo(() => parts2.map(p => getRowHeight(p.value)), [parts2]);

  const areaGridWidth = useMemo(() => colWidths.reduce((a, b) => a + b, 0), [colWidths]);
  const areaGridHeight = useMemo(() => rowHeights.reduce((a, b) => a + b, 0), [rowHeights]);

  const colors = [
    { bg: 'bg-sky-50', border: 'border-sky-300', text: 'text-sky-700', svgFill: '#F0F9FF', svgStroke: '#38BDF8', color: 'bg-sky-500' },
    { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700', svgFill: '#FEF3C7', svgStroke: '#FBBF24', color: 'bg-amber-500' },
    { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', svgFill: '#ECFDF5', svgStroke: '#34D399', color: 'bg-emerald-500' },
    { bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-700', svgFill: '#FAF5FF', svgStroke: '#C084FC', color: 'bg-purple-500' }
  ];

  const getCellColor = (r: number, c: number) => {
    return colors[(r * 3 + c) % colors.length];
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 font-sans">
      <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-100 shadow-xl w-full max-w-4xl text-left">
        
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center mb-8 border-b border-slate-100 pb-6 w-full">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => handleSubModeChange('single_split')}
              className={`flex-1 sm:flex-initial py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subMode === 'single_split' ? 'bg-white text-[#2C7A7B] shadow-sm' : 'text-slate-505 hover:text-slate-800'
              }`}
            >
              <Columns size={16} />
              საწყისი დაშლა
            </button>
            <button
              onClick={() => handleSubModeChange('grid')}
              className={`flex-1 sm:flex-initial py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subMode === 'grid' ? 'bg-white text-[#2C7A7B] shadow-sm' : 'text-slate-505 hover:text-slate-800'
              }`}
            >
              <Grid size={16} />
              უჯრებიანი მოდელი
            </button>
            <button
              onClick={() => handleSubModeChange('area')}
              className={`flex-1 sm:flex-initial py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subMode === 'area' ? 'bg-white text-[#2C7A7B] shadow-sm' : 'text-slate-550 hover:text-slate-800'
              }`}
            >
              <Square size={16} />
              ფართობის მოდელი
            </button>
            <button
              onClick={() => handleSubModeChange('division')}
              className={`flex-1 sm:flex-initial py-3 px-6 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                subMode === 'division' ? 'bg-white text-[#2C7A7B] shadow-sm' : 'text-slate-550 hover:text-slate-800'
              }`}
            >
              <Divide size={16} />
              გაყოფის მოდელირება
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 bg-slate-50 p-6 rounded-[24px] border border-slate-100 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between w-full">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto text-left">
              <div className="flex flex-col gap-1.5 w-full sm:w-36 text-left">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                  {subMode === 'division' ? 'გასაყოფი' : 'რიცხვი 1'}
                </label>
                <input 
                  type="number" 
                  min={1}
                  max={subMode === 'single_split' ? 40 : subMode === 'grid' ? 40 : 9999}
                  value={num1Str}
                  onChange={e => {
                    setNum1Str(e.target.value);
                    setIsGenerated(false);
                  }}
                  className="w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-[#38B2AC] bg-white outline-none font-black text-center text-lg text-slate-800"
                />
              </div>
              <span className="text-3xl font-black text-slate-300 mt-0 sm:mt-4">
                {subMode === 'division' ? ':' : '×'}
              </span>
              <div className="flex flex-col gap-1.5 w-full sm:w-36 text-left">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                  {subMode === 'division' ? 'გამყოფი' : 'რიცხვი 2'}
                </label>
                <input 
                  type="number" 
                  min={1}
                  max={subMode === 'single_split' ? 40 : subMode === 'grid' ? 40 : 999}
                  value={num2Str}
                  onChange={e => {
                    setNum2Str(e.target.value);
                    setIsGenerated(false);
                  }}
                  className="w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-[#38B2AC] bg-white outline-none font-black text-center text-lg text-slate-800"
                />
              </div>
              
              <button 
                onClick={handleBuild} 
                className="w-full sm:w-auto mt-0 sm:mt-4 px-8 py-3.5 bg-[#38B2AC] hover:bg-[#2C7A7B] text-white rounded-xl font-bold hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer whitespace-nowrap"
              >
                მოდელის აგება ⚡
              </button>
            </div>

            <div className="flex flex-col gap-2 w-full md:w-auto text-left">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-left">სავარჯიშო მაგალითები:</div>
              <div className="flex flex-wrap gap-2 justify-start text-left">
                {subMode === 'single_split' ? (
                  [
                    { n1: 12, n2: 19 },
                    { n1: 19, n2: 12 },
                    { n1: 8, n2: 15 }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handlePreset(preset.n1, preset.n2)}
                      className="px-4 py-2 bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 text-[#2C7A7B] font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      {preset.n1} × {preset.n2}
                    </button>
                  ))
                ) : subMode === 'grid' ? (
                  [
                    { n1: 12, n2: 15 },
                    { n1: 24, n2: 18 },
                    { n1: 8, n2: 6 }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handlePreset(preset.n1, preset.n2)}
                      className="px-4 py-2 bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 text-[#2C7A7B] font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      {preset.n1} × {preset.n2}
                    </button>
                  ))
                ) : subMode === 'division' ? (
                  [
                    { n1: 375, n2: 5 },
                    { n1: 375, n2: 15 },
                    { n1: 480, n2: 12 }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handlePreset(preset.n1, preset.n2)}
                      className="px-4 py-2 bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 text-[#2C7A7B] font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      {preset.n1} : {preset.n2}
                    </button>
                  ))
                ) : (
                  [
                    { n1: 125, n2: 34 },
                    { n1: 452, n2: 12 },
                    { n1: 68, n2: 45 }
                  ].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handlePreset(preset.n1, preset.n2)}
                      className="px-4 py-2 bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 text-[#2C7A7B] font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      {preset.n1} × {preset.n2}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {subMode === 'division' && isGenerated && (
            <div className="w-full mt-2 p-5 bg-white rounded-2xl border border-slate-100 shadow-inner flex flex-col gap-5 text-left">
              <div className="flex flex-col md:flex-row gap-6 justify-between items-center w-full">
                <div className="flex flex-col gap-2.5 w-full md:w-auto text-left">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                    ⚙️ როგორ გსურთ დაიშალოს გასაყოფი ({renderedN1})?
                  </div>
                  <p className="text-xs text-slate-500 font-bold text-left">
                    შეიყვანეთ შესაკრებები ისე, რომ მათი ჯამი იყოს {renderedN1}.
                  </p>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto justify-start md:justify-end text-left">
                  <div className="flex flex-col gap-1 w-24 text-left">
                    <label className="text-[10px] font-bold text-slate-400">ნაწილი A</label>
                    <input
                      type="number"
                      min={1}
                      max={renderedN1 - 1}
                      value={divSplitA}
                      onChange={e => handleDivSplitAChange(e.target.value)}
                      className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                    />
                  </div>
                  <span className="text-xl font-bold text-slate-400 mt-4">+</span>
                  <div className="flex flex-col gap-1 w-24 text-left animate-none">
                    <label className="text-[10px] font-bold text-slate-400">ნაწილი B</label>
                    <input
                      type="number"
                      min={1}
                      max={renderedN1 - 1}
                      value={divSplitB}
                      onChange={e => handleDivSplitBChange(e.target.value)}
                      className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                    />
                  </div>
                  <span className="text-xl font-bold text-slate-400 mt-4">=</span>
                  <div className="flex flex-col gap-1 w-24 text-left">
                    <label className="text-[10px] font-bold text-slate-440">ჯამი</label>
                    <div className="w-full p-2.5 rounded-lg border border-teal-100 bg-teal-50/70 text-[#2C7A7B] font-black text-center text-sm">
                      {renderedN1}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {subMode === 'single_split' && isGenerated && (
            <div className="w-full mt-2 p-5 bg-white rounded-2xl border border-slate-100 shadow-inner flex flex-col gap-5 text-left">
              <div className="flex flex-col gap-2 w-full border-b border-slate-100 pb-4 text-left">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                  🎯 რომელი რიცხვი გსურთ დავშალოთ?
                </div>
                <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl self-start w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setSplitDimension('num2');
                      setIsSplitSeparated(false);
                    }}
                    className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap ${
                      splitDimension === 'num2' ? 'bg-[#38B2AC] text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    ↔️ სიგრძე ({renderedN2}) - ჰორიზონტალური
                  </button>
                  <button
                    onClick={() => {
                      setSplitDimension('num1');
                      setIsSplitSeparated(false);
                    }}
                    className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap ${
                      splitDimension === 'num1' ? 'bg-[#38B2AC] text-white shadow-sm' : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    ↕️ სიგანე ({renderedN1}) - ვერტიკალური
                  </button>
                </div>
              </div>

              {splitDimension === 'num2' ? (
                <div className="flex flex-col md:flex-row gap-6 justify-between items-center w-full">
                  <div className="flex flex-col gap-2.5 w-full md:w-auto text-left">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                      ⚙️ როგორ გსურთ დაიშალოს სიგრძე ({renderedN2}):
                    </div>
                    <div className="flex gap-2 bg-slate-100 p-1 rounded-xl self-start">
                      <button
                        onClick={() => setNum2SplitType('add')}
                        className={`py-2 px-4 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                          num2SplitType === 'add' ? 'bg-[#38B2AC] text-white' : 'text-slate-655 hover:bg-slate-200'
                        }`}
                      >
                        შეკრებით (+)
                      </button>
                      <button
                        onClick={() => setNum2SplitType('sub')}
                        className={`py-2 px-4 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                          num2SplitType === 'sub' ? 'bg-[#38B2AC] text-white' : 'text-slate-655 hover:bg-slate-205'
                        }`}
                      >
                        გამოკლებით (-)
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-start md:justify-end text-left">
                    {num2SplitType === 'add' ? (
                      <>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">შესაკრები A</label>
                          <input
                            type="number"
                            min={1}
                            max={renderedN2 - 1}
                            value={num2SplitA}
                            onChange={e => handleSplitAChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                        <span className="text-xl font-bold text-slate-400 mt-4">+</span>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">შესაკრები B</label>
                          <input
                            type="number"
                            min={1}
                            max={renderedN2 - 1}
                            value={num2SplitB}
                            onChange={e => handleSplitBChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">საკლები A</label>
                          <input
                            type="number"
                            min={renderedN2 + 1}
                            value={num2SplitA}
                            onChange={e => handleSplitAChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                        <span className="text-xl font-bold text-slate-300 mt-4">-</span>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">მაკლები B</label>
                          <input
                            type="number"
                            min={1}
                            value={num2SplitB}
                            onChange={e => handleSplitBChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row gap-6 justify-between items-center w-full">
                  <div className="flex flex-col gap-2.5 w-full md:w-auto text-left animate-none">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                      ⚙️ როგორ გსურთ დაიშალოს სიგანე ({renderedN1}):
                    </div>
                    <div className="flex gap-2 bg-slate-100 p-1 rounded-xl self-start">
                      <button
                        onClick={() => setNum1SplitType('add')}
                        className={`py-2 px-4 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                          num1SplitType === 'add' ? 'bg-[#38B2AC] text-white' : 'text-slate-655 hover:bg-slate-200'
                        }`}
                      >
                        შეკრებით (+)
                      </button>
                      <button
                        onClick={() => setNum1SplitType('sub')}
                        className={`py-2 px-4 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                          num1SplitType === 'sub' ? 'bg-[#38B2AC] text-white' : 'text-slate-655 hover:bg-slate-205'
                        }`}
                      >
                        გამოკლებით (-)
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-start md:justify-end text-left">
                    {num1SplitType === 'add' ? (
                      <>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">შესაკრები A</label>
                          <input
                            type="number"
                            min={1}
                            max={renderedN1 - 1}
                            value={num1SplitA}
                            onChange={e => handleSplit1AChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                        <span className="text-xl font-bold text-slate-400 mt-4">+</span>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">შესაკრები B</label>
                          <input
                            type="number"
                            min={1}
                            max={renderedN1 - 1}
                            value={num1SplitB}
                            onChange={e => handleSplit1BChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col gap-1 w-24 text-left animate-none">
                          <label className="text-[10px] font-bold text-slate-400">საკლები A</label>
                          <input
                            type="number"
                            min={renderedN1 + 1}
                            value={num1SplitA}
                            onChange={e => handleSplit1AChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                        <span className="text-xl font-bold text-slate-300 mt-4">-</span>
                        <div className="flex flex-col gap-1 w-24 text-left">
                          <label className="text-[10px] font-bold text-slate-400">მაკლები B</label>
                          <input
                            type="number"
                            min={1}
                            value={num1SplitB}
                            onChange={e => handleSplit1BChange(e.target.value)}
                            className="w-full p-2.5 rounded-lg border-2 border-slate-200 text-center font-bold text-sm bg-slate-50 focus:bg-white focus:border-[#38B2AC] text-slate-800"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {isGenerated && (
            <div className="w-full mt-2 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-stretch text-left">
              <div className="flex flex-col gap-1.5 flex-1 text-left">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                  🎨 აირჩიე ნაწილის ფერი A:
                </div>
                <div className="flex flex-wrap gap-1.5 text-left">
                  {pastelColorsList.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSplitColorA(c.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        splitColorA === c.id ? 'bg-slate-50 border-slate-400 ring-2 ring-slate-400/20' : 'bg-white border-slate-200 hover:border-slate-305'
                      }`}
                    >
                      <span className="w-3 h-3 rounded border" style={{ backgroundColor: c.fill, borderColor: c.stroke }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 flex-1 text-left">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">
                  🎨 აირჩიე ნაწილის ფერი B:
                </div>
                <div className="flex flex-wrap gap-1.5 text-left animate-none">
                  {pastelColorsList.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSplitColorB(c.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        splitColorB === c.id ? 'bg-slate-50 border-slate-400 ring-2 ring-slate-400/20' : 'bg-white border-slate-200 hover:border-slate-305'
                      }`}
                    >
                      <span className="w-3 h-3 rounded border" style={{ backgroundColor: c.fill, borderColor: c.stroke }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="my-4 p-4.5 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-bold text-sm text-center">
            ⚠️ {errorMsg}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center w-full">
          <AnimatePresence mode="wait">
            {!isGenerated ? (
              <motion.div key="empty-prompt" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="p-12 border-4 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center text-center max-w-md w-full">
                <div className="w-16 h-16 bg-[#38B2AC]/10 rounded-full flex items-center justify-center text-[#38B2AC] mb-4 mx-auto">
                  <Calculator size={32} />
                </div>
                <h4 className="font-extrabold text-slate-700 text-lg mb-2">რიცხვები ჩაწერილია</h4>
                <p className="text-xs text-slate-450 leading-relaxed font-bold">მოდელის ასაგებად და უჯრების სანახავად დააჭირეთ ლურჯ ღილაკს: <strong>„მოდელის აგება ⚡“</strong></p>
              </motion.div>
            ) : (
              <motion.div key={`rendered-model-${subMode}-${renderedN1}-${renderedN2}`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.35 }} className="w-full flex flex-col items-center justify-center">
                <div className="bg-[#FAFDFD] p-5 md:p-8 rounded-[32px] border border-[#CBD5E1]/40 shadow-sm w-full flex justify-center items-center overflow-x-auto">
                  {subMode === 'single_split' ? (
                    (() => {
                      const startX = 75;
                      const startY = 75;
                      const H_local = renderedN1;
                      const W_local = renderedN2;
                      
                      const gap = isSplitSeparated ? 24 : 0;
                      const colorA = getPastelColor(splitColorA);
                      const colorB = getPastelColor(splitColorB);

                      if (splitDimension === 'num2') {
                        const maxW = num2SplitType === 'add' ? W_local : Math.max(W_local, num2SplitA);
                        const scale = Math.min(380 / maxW, 250 / H_local, 18);
                        const totalHeight = startY + H_local * scale + 45;
                        const rightBoundary = num2SplitType === 'add' ? startX + (num2SplitA + num2SplitB) * scale : startX + W_local * scale + gap + num2SplitB * scale;

                        const addOutside = (num2SplitA * scale < 90) || (num2SplitB * scale < 90) || (H_local * scale < 25);
                        const subOutside = (W_local * scale < 90) || (num2SplitB * scale < 155) || (H_local * scale < 25);
                        const hasOutside = num2SplitType === 'add' ? addOutside : subOutside;
                        const totalWidth = rightBoundary + (hasOutside ? 165 : 45);

                        return (
                          <svg id="model-single-split-svg" width="100%" height="100%" viewBox={`0 0 ${totalWidth} ${totalHeight}`} className="max-w-[500px] h-auto drop-shadow-md select-none font-sans">
                            {!showNumbers && <style>{`#model-single-split-svg text { display: none !important; }`}</style>}
                            {num2SplitType === 'add' ? (
                              <>
                                <rect x={startX} y={startY} width={num2SplitA * scale} height={H_local * scale} fill={colorA.fill} stroke={colorA.stroke} strokeWidth={2} />
                                {[...Array(num2SplitA - 1)].map((_, i) => (
                                  <line key={`grid-v-a-${i}`} x1={startX + (i + 1) * scale} y1={startY} x2={startX + (i + 1) * scale} y2={startY + H_local * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}
                                {[...Array(H_local - 1)].map((_, i) => (
                                  <line key={`grid-h-a-${i}`} x1={startX} y1={startY + (i + 1) * scale} x2={startX + num2SplitA * scale} y2={startY + (i + 1) * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}

                                {renderCellFormula(startX, startY, num2SplitA * scale, H_local * scale, H_local, num2SplitA, H_local * num2SplitA, startX + (num2SplitA + num2SplitB) * scale, colorA.darkText, false, true)}
                                <line x1={startX + 1} y1={startY - 15} x2={startX + num2SplitA * scale - 1} y2={startY - 15} stroke="#4A5568" strokeWidth={1.5} />
                                <line x1={startX + 1} y1={startY - 15} x2={startX + 1} y2={startY - 10} stroke="#4A5568" strokeWidth={1.5} />
                                <line x1={startX + num2SplitA * scale - 1} y1={startY - 15} x2={startX + num2SplitA * scale - 1} y2={startY - 10} stroke="#4A5568" strokeWidth={1.5} />
                                <text x={startX + (num2SplitA * scale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={11} fontWeight="black">{num2SplitA}</text>

                                <rect x={startX + num2SplitA * scale} y={startY} width={num2SplitB * scale} height={H_local * scale} fill={colorB.fill} stroke={colorB.stroke} strokeWidth={2} />
                                {[...Array(num2SplitB - 1)].map((_, i) => (
                                  <line key={`grid-v-b-${i}`} x1={startX + num2SplitA * scale + (i + 1) * scale} y1={startY} x2={startX + num2SplitA * scale + (i + 1) * scale} y2={startY + H_local * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}
                                {[...Array(H_local - 1)].map((_, i) => (
                                  <line key={`grid-h-b-${i}`} x1={startX + num2SplitA * scale} y1={startY + (i + 1) * scale} x2={startX + (num2SplitA + num2SplitB) * scale} y2={startY + (i + 1) * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}

                                {renderCellFormula(startX + num2SplitA * scale, startY, num2SplitB * scale, H_local * scale, H_local, num2SplitB, H_local * num2SplitB, startX + (num2SplitA + num2SplitB) * scale, colorB.darkText, false, true)}
                                <line x1={startX + num2SplitA * scale + 1} y1={startY - 15} x2={startX + (num2SplitA + num2SplitB) * scale - 1} y2={startY - 15} stroke="#4A5568" strokeWidth={1.5} />
                                <text x={startX + num2SplitA * scale + (num2SplitB * scale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={11} fontWeight="black">{num2SplitB}</text>
                              </>
                            ) : (
                              <>
                                <rect x={startX} y={startY} width={W_local * scale} height={H_local * scale} fill={colorA.fill} stroke={colorA.stroke} strokeWidth={2} />
                                {[...Array(W_local - 1)].map((_, i) => (
                                  <line key={`sub-grid-v-a-${i}`} x1={startX + (i + 1) * scale} y1={startY} x2={startX + (i + 1) * scale} y2={startY + H_local * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}
                                {[...Array(H_local - 1)].map((_, i) => (
                                  <line key={`sub-grid-h-a-${i}`} x1={startX} y1={startY + (i + 1) * scale} x2={startX + W_local * scale} y2={startY + (i + 1) * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}

                                {!isSplitSeparated ? (
                                  renderCellFormula(startX, startY, W_local * scale, H_local * scale, H_local, W_local, H_local * W_local, rightBoundary, colorA.darkText, false, true)
                                ) : (
                                  renderCellFormula(startX, startY, W_local * scale, H_local * scale, `${H_local}(${num2SplitA} - ${num2SplitB})`, "", H_local * W_local, rightBoundary, colorA.darkText, false, true)
                                )}

                                <line x1={startX + 1} y1={startY - 15} x2={startX + W_local * scale - 1} y2={startY - 15} stroke="#4A5568" strokeWidth={2.5} />
                                <text x={startX + (W_local * scale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={14} fontWeight="black">{W_local}</text>

                                <g>
                                  <rect x={startX + W_local * scale + gap} y={startY} width={num2SplitB * scale} height={H_local * scale} fill={colorB.fill} stroke={colorB.stroke} strokeWidth={2} />
                                  {[...Array(num2SplitB - 1)].map((_, i) => (
                                    <line key={`sub-grid-v-b-${i}`} x1={startX + W_local * scale + gap + (i + 1) * scale} y1={startY} x2={startX + W_local * scale + gap + (i + 1) * scale} y2={startY + H_local * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                  ))}
                                  {renderCellFormula(startX + W_local * scale + gap, startY, num2SplitB * scale, H_local * scale, H_local, num2SplitB, H_local * num2SplitB, rightBoundary, colorB.darkText, true, true)}
                                </g>
                                <line x1={startX + W_local * scale + gap + 1} y1={startY - 15} x2={startX + (W_local + num2SplitB) * scale + gap - 1} y2={startY - 15} stroke={isSplitSeparated ? colorB.stroke : "#E53E3E"} strokeWidth={2.5} />
                                <text x={startX + W_local * scale + gap + (num2SplitB * scale) / 2} y={startY - 22} textAnchor="middle" fill={isSplitSeparated ? colorB.text : "#E53E3E"} fontSize={14} fontWeight="black">{num2SplitB}</text>
                              </>
                            )}
                            <line x1={startX - 15} y1={startY + 1} x2={startX - 15} y2={startY + H_local * scale - 1} stroke="#4A5568" strokeWidth={2.5} />
                            <text x={startX - 24} y={startY + (H_local * scale) / 2 + 5} textAnchor="end" fill="#2D3748" fontSize={14} fontWeight="black">{H_local}</text>
                          </svg>
                        );
                      } else {
                        const maxH = num1SplitType === 'add' ? H_local : Math.max(H_local, num1SplitA);
                        const scale = Math.min(380 / W_local, 250 / maxH, 18);
                        const totalWidth = startX + W_local * scale + 45;
                        const bottomBoundary = num1SplitType === 'add' ? startY + (num1SplitA + num1SplitB) * scale : startY + H_local * scale + gap + num1SplitB * scale;

                        const addOutside = (W_local * scale < 90) || (num1SplitA * scale < 25) || (num1SplitB * scale < 25);
                        const subOutside = (W_local * scale < 90) || (num1SplitB * scale < 25) || (H_local * scale < 25);
                        const hasOutside = num1SplitType === 'add' ? addOutside : subOutside;
                        const totalHeight = bottomBoundary + (hasOutside ? 65 : 45);

                        return (
                          <svg id="model-single-split-svg" width="100%" height="100%" viewBox={`0 0 ${totalWidth + (hasOutside ? 120 : 0)} ${totalHeight}`} className="max-w-[500px] h-auto drop-shadow-md select-none font-sans">
                            {!showNumbers && <style>{`#model-single-split-svg text { display: none !important; }`}</style>}
                            {num1SplitType === 'add' ? (
                              <>
                                <rect x={startX} y={startY} width={W_local * scale} height={num1SplitA * scale} fill={colorA.fill} stroke={colorA.stroke} strokeWidth={2} />
                                {[...Array(W_local - 1)].map((_, i) => (
                                  <line key={`grid-v-a-v-${i}`} x1={startX + (i + 1) * scale} y1={startY} x2={startX + (i + 1) * scale} y2={startY + num1SplitA * scale} stroke="#94A3B8" strokeWidth={0.8} strokeDasharray="2,2" />
                                ))}
                                {renderCellFormula(startX, startY, W_local * scale, num1SplitA * scale, num1SplitA, W_local, W_local * num1SplitA, startX + W_local * scale, colorA.darkText, false, true)}
                                <line x1={startX - 15} y1={startY + 1} x2={startX - 15} y2={startY + num1SplitA * scale - 1} stroke="#4A5568" strokeWidth={1.5} />
                                <text x={startX - 22} y={startY + (num1SplitA * scale) / 2 + 4} textAnchor="end" fill="#2D3748" fontSize={11} fontWeight="black">{num1SplitA}</text>

                                <rect x={startX} y={startY + num1SplitA * scale + gap} width={W_local * scale} height={num1SplitB * scale} fill={colorB.fill} stroke={colorB.stroke} strokeWidth={2} />
                                {renderCellFormula(startX, startY + num1SplitA * scale + gap, W_local * scale, num1SplitB * scale, num1SplitB, W_local, W_local * num1SplitB, startX + W_local * scale, colorB.darkText, false, true)}
                                <line x1={startX - 15} y1={startY + num1SplitA * scale + gap + 1} x2={startX - 15} y2={startY + (num1SplitA + num1SplitB) * scale + gap - 1} stroke="#4A5568" strokeWidth={1.5} />
                                <text x={startX - 22} y={startY + num1SplitA * scale + gap + (num1SplitB * scale) / 2 + 4} textAnchor="end" fill="#2D3748" fontSize={11} fontWeight="black">{num1SplitB}</text>
                              </>
                            ) : (
                              <>
                                <rect x={startX} y={startY} width={W_local * scale} height={H_local * scale} fill={colorA.fill} stroke={colorA.stroke} strokeWidth={2} />
                                {renderCellFormula(startX, startY, W_local * scale, H_local * scale, H_local, W_local, H_local * W_local, startX + W_local * scale, colorA.darkText, false, true)}
                                <line x1={startX - 15} y1={startY + 1} x2={startX - 15} y2={startY + H_local * scale - 1} stroke="#4A5568" strokeWidth={2.5} />
                                <text x={startX - 22} y={startY + (H_local * scale) / 2 + 4} textAnchor="end" fill="#2D3748" fontSize={14} fontWeight="black">{H_local}</text>

                                <rect x={startX} y={startY + H_local * scale + gap} width={W_local * scale} height={num1SplitB * scale} fill={colorB.fill} stroke={colorB.stroke} strokeWidth={2} />
                                {renderCellFormula(startX, startY + H_local * scale + gap, W_local * scale, num1SplitB * scale, num1SplitB, W_local, W_local * num1SplitB, startX + W_local * scale, colorB.darkText, true, true)}
                                <line x1={startX - 15} y1={startY + H_local * scale + gap + 1} x2={startX - 15} y2={startY + H_local * scale + gap + num1SplitB * scale - 1} stroke={isSplitSeparated ? colorB.stroke : "#E53E3E"} strokeWidth={2.5} />
                                <text x={startX - 22} y={startY + H_local * scale + gap + (num1SplitB * scale) / 2 + 4} textAnchor="end" fill={isSplitSeparated ? colorB.text : "#E53E3E"} fontSize={14} fontWeight="black">{num1SplitB}</text>
                              </>
                            )}
                            <line x1={startX + 1} y1={startY - 15} x2={startX + W_local * scale - 1} y2={startY - 15} stroke="#4A5568" strokeWidth={2.5} />
                            <text x={startX + (W_local * scale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={14} fontWeight="black">{W_local}</text>
                          </svg>
                        );
                      }
                    })()
                  ) : subMode === 'grid' ? (
                    (() => {
                      const startX = 65;
                      const startY = 65;
                      const showLeftCol = W_tens > 0;
                      const showRightCol = W_ones > 0;
                      const showTopRow = H_tens > 0;
                      const showBottomRow = H_ones > 0;

                      const rightBoundary = startX + W * gridScale;
                      let hasOutside = false;
                      if (showLeftCol && showTopRow && (W_tens * gridScale < 90 || H_tens * gridScale < 25)) hasOutside = true;
                      const totalWidth = rightBoundary + (hasOutside ? 165 : 45);
                      const totalHeight = startY + H * gridScale + 45;

                      return (
                        <svg id="model-grid-svg" width="100%" height="100%" viewBox={`0 0 ${totalWidth} ${totalHeight}`} className="max-w-[410px] h-auto drop-shadow-md select-none font-sans">
                          {!showNumbers && <style>{`#model-grid-svg text { display: none !important; }`}</style>}
                          {showLeftCol && showTopRow && <rect x={startX} y={startY} width={W_tens * gridScale} height={H_tens * gridScale} fill="#EBF8FF" stroke="#90CDF4" strokeWidth={1.5} />}
                          {showRightCol && showTopRow && <rect x={startX + W_tens * gridScale} y={startY} width={W_ones * gridScale} height={H_tens * gridScale} fill="#FEFCBF" stroke="#F6E05E" strokeWidth={1.5} />}
                          {showLeftCol && showBottomRow && <rect x={startX} y={startY + H_tens * gridScale} width={W_tens * gridScale} height={H_ones * gridScale} fill="#E6FFFA" stroke="#81E6D9" strokeWidth={1.5} />}
                          {showRightCol && showBottomRow && <rect x={startX + W_tens * gridScale} y={startY + H_tens * gridScale} width={W_ones * gridScale} height={H_ones * gridScale} fill="#EBF4FF" stroke="#BEE3F8" strokeWidth={1.5} />}

                          <rect x={startX} y={startY} width={W * gridScale} height={H * gridScale} fill="none" stroke="#4A5568" strokeWidth={2.5} />
                          {showLeftCol && <text x={startX + (W_tens * gridScale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={11} fontWeight="black">{W_tens}</text>}
                          {showRightCol && <text x={startX + W_tens * gridScale + (W_ones * gridScale) / 2} y={startY - 22} textAnchor="middle" fill="#2D3748" fontSize={11} fontWeight="black">{W_ones}</text>}
                          <text x={startX + (W * gridScale) / 2} y={startY - 45} textAnchor="middle" fill="#2C7A7B" fontSize={13} fontWeight="black">{W}</text>

                          {showTopRow && <text x={startX - 22} y={startY + (H_tens * gridScale) / 2 + 3} textAnchor="end" fill="#2D3748" fontSize={11} fontWeight="black">{H_tens}</text>}
                          {showBottomRow && <text x={startX - 22} y={startY + H_tens * gridScale + (H_ones * gridScale) / 2 + 3} textAnchor="end" fill="#2D3748" fontSize={11} fontWeight="black">{H_ones}</text>}
                          <text x={startX - 45} y={startY + (H * gridScale) / 2 + 4} textAnchor="middle" transform={`rotate(-90, ${startX - 45}, ${startY + (H * gridScale) / 2})`} fill="#2C7A7B" fontSize={13} fontWeight="black">{H}</text>

                          {showLeftCol && showTopRow && renderCellFormula(startX, startY, W_tens * gridScale, H_tens * gridScale, H_tens, W_tens, W_tens * H_tens, rightBoundary, "#1A365D", false, true)}
                          {showRightCol && showTopRow && renderCellFormula(startX + W_tens * gridScale, startY, W_ones * gridScale, H_tens * gridScale, H_tens, W_ones, W_ones * H_tens, rightBoundary, "#975A16", false, true)}
                          {showLeftCol && showBottomRow && renderCellFormula(startX, startY + H_tens * gridScale, W_tens * gridScale, H_ones * gridScale, H_ones, W_tens, W_tens * H_ones, rightBoundary, "#1C3D32", false, true)}
                          {showRightCol && showBottomRow && renderCellFormula(startX + W_tens * gridScale, startY + H_tens * gridScale, W_ones * gridScale, H_ones * gridScale, H_ones, W_ones, W_ones * H_ones, rightBoundary, "#1A365D", false, true)}
                        </svg>
                      );
                    })()
                  ) : subMode === 'area' ? (
                    (() => {
                      const startX = 75;
                      const startY = 75;
                      const rightBoundary = startX + areaGridWidth;
                      let hasOutside = false;
                      const totalWidth = rightBoundary + (hasOutside ? 165 : 45);
                      const totalHeight = startY + areaGridHeight + 45;

                      return (
                        <svg id="model-area-svg" width="100%" height="100%" viewBox={`0 0 ${totalWidth} ${totalHeight}`} className="max-w-[500px] h-auto drop-shadow-md select-none font-sans">
                          {!showNumbers && <style>{`#model-area-svg text { display: none !important; }`}</style>}
                          {(() => {
                            let currY = startY;
                            const rects = [];
                            for (let r = 0; r < parts2.length; r++) {
                              const rVal = parts2[r].value;
                              const rLabel = parts2[r].label;
                              const currentH = rowHeights[r];
                              let currX = startX;
                              for (let c = 0; c < parts1.length; c++) {
                                const cVal = parts1[c].value;
                                const cLabel = parts1[c].label;
                                const currentW = colWidths[c];
                                const cellStyle = getCellColor(r, c);
                                rects.push(
                                  <g key={`rect-${r}-${c}`}>
                                    <rect x={currX} y={currY} width={currentW} height={currentH} fill={cellStyle.svgFill} stroke={cellStyle.svgStroke} strokeWidth={2} />
                                    {renderCellFormula(currX, currY, currentW, currentH, rLabel, cLabel, cVal * rVal, rightBoundary, "#1A202C", false, true)}
                                  </g>
                                );
                                currX += currentW;
                              }
                              currY += currentH;
                            }
                            return rects;
                          })()}

                          {(() => {
                            let currX = startX;
                            const topBrackets = [];
                            for (let c = 0; c < parts1.length; c++) {
                              const label = parts1[c].label;
                              const w = colWidths[c];
                              topBrackets.push(
                                <g key={`tb-${c}`}>
                                  <line x1={currX + 2} y1={startY - 15} x2={currX + w - 2} y2={startY - 15} stroke="#4A5568" strokeWidth={1.5} />
                                  <text x={currX + w / 2} y={startY - 22} textAnchor="middle" fill="#4A5568" fontSize={11} fontWeight="black">{label}</text>
                                </g>
                              );
                              currX += w;
                            }
                            return topBrackets;
                          })()}
                          <line x1={startX - 38} y1={startY} x2={startX - 38} y2={startY + areaGridHeight} stroke="#2C7A7B" strokeWidth={2.5} />
                          <text x={startX - 45} y={startY + areaGridHeight / 2 + 4} textAnchor="middle" transform={`rotate(-90, ${startX - 45}, ${startY + areaGridHeight / 2})`} fill="#2C7A7B" fontSize={14} fontWeight="black">{renderedN2}</text>
                        </svg>
                      );
                    })()
                  ) : (
                    (() => {
                      const startX = 75;
                      const startY = 75;
                      const height = 150;
                      const wA = divSplitB > 0 ? 250 : 400;
                      const wB = divSplitB > 0 ? 150 : 0;
                      const totalWidth = startX + wA + wB + 80;
                      const totalHeight = startY + height + 60;
                      const rightBoundary = startX + wA + wB;

                      return (
                        <svg id="model-division-svg" width="100%" height="100%" viewBox={`0 0 ${totalWidth} ${totalHeight}`} className="max-w-[500px] h-auto drop-shadow-md select-none font-sans">
                          {!showNumbers && <style>{`#model-division-svg text { display: none !important; }`}</style>}
                          <rect x={startX} y={startY} width={wA} height={height} fill="#F0F9FF" stroke="#38BDF8" strokeWidth={2.5} />
                          <text x={startX + wA / 2} y={startY + height / 2 - 10} textAnchor="middle" fill="#0369A1" fontSize={15} fontWeight="black">{divSplitA}</text>
                          <text x={startX + wA / 2} y={startY + height / 2 + 15} textAnchor="middle" fill="#0369A1" fontSize={12} fontWeight="bold">{divSplitA} : {renderedN2} = {divSplitA % renderedN2 === 0 ? divSplitA / renderedN2 : (divSplitA / renderedN2).toFixed(1)}</text>

                          {divSplitB > 0 && (
                            <>
                              <rect x={startX + wA} y={startY} width={wB} height={height} fill="#FEF3C7" stroke="#FBBF24" strokeWidth={2.5} />
                              <text x={startX + wA + wB / 2} y={startY + height / 2 - 10} textAnchor="middle" fill="#B45309" fontSize={15} fontWeight="black">{divSplitB}</text>
                              <text x={startX + wA + wB / 2} y={startY + height / 2 + 15} textAnchor="middle" fill="#B45309" fontSize={12} fontWeight="bold">{divSplitB} : {renderedN2} = {divSplitB % renderedN2 === 0 ? divSplitB / renderedN2 : (divSplitB / renderedN2).toFixed(1)}</text>
                            </>
                          )}
                          <line x1={startX - 15} y1={startY + 2} x2={startX - 15} y2={startY + height - 2} stroke="#2C7A7B" strokeWidth={2} />
                          <text x={startX - 22} y={startY + height / 2 + 4} textAnchor="end" fill="#2C7A7B" fontSize={14} fontWeight="black">{renderedN2}</text>
                        </svg>
                      );
                    })()
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 w-full">
                  {subMode === 'single_split' && (
                    <div>
                      {!isSplitSeparated ? (
                        <button onClick={() => setIsSplitSeparated(true)} className="flex items-center gap-2 py-3 px-6 bg-[#38B2AC] hover:bg-[#319795] text-white font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 text-sm">
                          <span>შემდეგი (გამოყოფა) ➡️</span>
                        </button>
                      ) : (
                        <button onClick={() => setIsSplitSeparated(false)} className="flex items-center gap-2 py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer text-xs">
                          <span>🔄 შეერთება ორმხრივად</span>
                        </button>
                      )}
                    </div>
                  )}

                  <button onClick={handleDownloadImage} className="flex items-center gap-2 py-3 px-6 bg-[#38B2AC] hover:bg-[#319795] text-white font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 text-sm">
                    <Download size={16} />
                    <span>ნახაზის ჩამოტვირთვა (JPG) 📥</span>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-center">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer text-slate-700 hover:text-slate-950 transition-colors py-2 px-4 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-2xl text-xs font-black shadow-sm select-none">
                    <input type="checkbox" id="toggle-show-numbers" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} className="w-4 h-4 text-[#38B2AC] bg-white border-slate-300 rounded focus:ring-[#3c7a7b] focus:ring-2 accent-[#38b2ac] cursor-pointer" />
                    <span>🔢 რიცხვების ჩვენება ნახაზზე</span>
                  </label>
                </div>

                <div className="mt-8 bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm w-full text-left">
                  <h4 className="font-extrabold text-[#234E52] text-md mb-4 flex items-center gap-2">
                    <Sparkles size={18} className="text-[#38B2AC]" />
                    ნაბიჯ-ნაბიჯ გამოთვლა:
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-3">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                        <div className="text-[10px] text-slate-400 font-black mb-1.5 uppercase">
                          {subMode === 'single_split' ? 'დავშალოთ მხოლოდ ერთი თანამამრავლი:' : subMode === 'division' ? 'გასაყოფის დაშლა ნაწილებად:' : 'თანამამრავლების დაშლა:'}
                        </div>
                        <div className="font-extrabold text-[#2C7A7B] text-sm flex flex-col gap-1.5">
                          <div>
                            {subMode === 'single_split' ? <span>• {renderedN1} (არ დავშალოთ)</span> : subMode === 'division' ? <span>• {renderedN1} = {divSplitA} + {divSplitB}</span> : <span>• {renderedN1} = {subMode === 'grid' ? `${W_tens} + ${W_ones}` : parts1.map(p => p.label).join(' + ')}</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-[#E6FFFA] to-white p-5 rounded-2.5xl border border-[#B2F5EA] flex flex-col justify-between shadow-sm">
                      <div className="bg-[#2C7A7B] text-white p-4.5 rounded-2xl flex items-center justify-between shadow-md">
                        <span className="text-xs font-black uppercase">{subMode === 'division' ? 'განაყოფი:' : 'პასუხი შერწყმით:'}</span>
                        <span className="text-2xl font-black">{subMode === 'division' ? (renderedN1 / renderedN2 === Math.floor(renderedN1 / renderedN2) ? renderedN1 / renderedN2 : (renderedN1 / renderedN2).toFixed(2)) : formatNumber(renderedN1 * renderedN2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
