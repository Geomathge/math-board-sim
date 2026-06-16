/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { toJpeg } from 'html-to-image';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  Plus
} from 'lucide-react';

interface ColumnDivisionViewProps {
  isMobileView: boolean;
}

interface PracticeStep {
  type: 'input_quotient' | 'auto_show' | 'done';
  title: string;
  description: string;
  expectedAnswer: string;
  promptLabel: string;
  hint: string;
  gridState: {
    quotient: string;
    activeDigitIndex: number;
    gridRows: { cells: string[]; isLine?: boolean; isHighlight?: boolean; highlightCols?: number[] }[];
    isPullDown?: boolean;
    pullDownCol?: number;
  };
}

function generatePracticeSequence(pNum1: number, pNum2: number): PracticeStep[] {
  const steps: PracticeStep[] = [];
  const divStr = pNum1.toString();
  const dLen = divStr.length;
  
  const gridHistory: { cells: string[]; isLine?: boolean; isHighlight?: boolean; highlightCols?: number[] }[] = [];
  let currentVal = 0;
  let quotient = '';
  
  let firstChunk = '';
  let startIdx = 0;
  while (startIdx < dLen) {
    firstChunk += divStr[startIdx];
    const val = parseInt(firstChunk);
    if (val >= pNum2 || startIdx === dLen - 1) {
      break;
    }
    startIdx++;
  }
  
  currentVal = parseInt(firstChunk);
  const qDigit = Math.floor(currentVal / pNum2);
  const product = qDigit * pNum2;
  const rem = currentVal - product;
  
  steps.push({
    type: 'input_quotient',
    title: 'განაყოფის ციფრი',
    description: `გაყოფას ვიწყებთ მარცხნიდან მარჯვნივ. პირველი საძიებო ნაწილი გვაქვს ${currentVal}. რამდენჯერ მოთავსდება ${currentVal}-ში ${pNum2}?`,
    expectedAnswer: qDigit.toString(),
    promptLabel: 'ჩაწერე პასუხი უშუალოდ გაყოფის დაფაში განაყოფის პირველ უჯრაში:',
    hint: `${currentVal}-ში ${pNum2} მოთავსდება ${qDigit}-ჯერ (ნაშთი: ${rem}).`,
    gridState: {
      quotient: '',
      activeDigitIndex: startIdx,
      gridRows: []
    }
  });
  
  quotient += qDigit.toString();
  
  const subCells = new Array(dLen + 1).fill('');
  const prodStr = product.toString();
  const rightCol = startIdx + 1;
  const startCol = rightCol - prodStr.length + 1;
  if (startCol - 1 >= 0) {
    subCells[startCol - 1] = '-';
  }
  for (let j = 0; j < prodStr.length; j++) {
    if (startCol + j <= dLen) {
      subCells[startCol + j] = prodStr[j];
    }
  }
  gridHistory.push({ cells: subCells, isHighlight: true, highlightCols: Array.from({length: prodStr.length}, (_, k) => startCol + k) });
  
  const lineCells = new Array(dLen + 1).fill('');
  const lineStart = Math.max(0, startCol - 1);
  for (let col = lineStart; col <= rightCol; col++) {
    lineCells[col] = '—';
  }
  gridHistory.push({ cells: lineCells, isLine: true });
  
  const remCells = new Array(dLen + 1).fill('');
  const remStr = rem.toString();
  const remStartCol = rightCol - remStr.length + 1;
  for (let j = 0; j < remStr.length; j++) {
    if (remStartCol + j <= dLen) {
      remCells[remStartCol + j] = remStr[j];
    }
  }
  gridHistory.push({ cells: remCells });
  
  steps.push({
    type: 'auto_show',
    title: 'გამრავლება და გამოკლება',
    description: `გავამრავლოთ: ${qDigit} × ${pNum2} = ${product}. გამოვაკლოთ ${currentVal}-ს მიღებული ნამრავლი: ${currentVal} - ${product} = ${rem}. მივიღეთ ნაშთი ${rem}.`,
    expectedAnswer: '',
    promptLabel: '',
    hint: '',
    gridState: {
      quotient: quotient,
      activeDigitIndex: startIdx,
      gridRows: JSON.parse(JSON.stringify(gridHistory))
    }
  });
  
  let i = startIdx + 1;
  let activeRem = rem;
  
  while (i < dLen) {
    const nextDigit = divStr[i];
    const nextDigitVal = parseInt(nextDigit);
    
    const lastRow = gridHistory[gridHistory.length - 1];
    lastRow.cells[i + 1] = nextDigit;
    activeRem = activeRem * 10 + nextDigitVal;
    
    steps.push({
      type: 'auto_show',
      title: 'ციფრის ჩამოტანა',
      description: `გასაყოფიდან ჩამოვიტანოთ მომდევნო ციფრი ${nextDigit} და მივიღებთ ${activeRem}-ს.`,
      expectedAnswer: '',
      promptLabel: '',
      hint: '',
      gridState: {
        quotient: quotient,
        activeDigitIndex: i,
        gridRows: JSON.parse(JSON.stringify(gridHistory)),
        isPullDown: true,
        pullDownCol: i + 1
      }
    });
    
    const qDigNext = Math.floor(activeRem / pNum2);
    const prodNext = qDigNext * pNum2;
    const remNext = activeRem - prodNext;
    
    steps.push({
      type: 'input_quotient',
      title: 'განაყოფის ციფრი',
      description: `რამდენჯერ მოთავსდება ${activeRem}-ში ${pNum2}?`,
      expectedAnswer: qDigNext.toString(),
      promptLabel: 'ჩაწერე განაყოფის მომდევნო ციფრი უშუალოდ გაყოფის დაფაში:',
      hint: `${activeRem}-ში ${pNum2} მოთავსდება ${qDigNext}-ჯერ (ნაშთი: ${remNext}).`,
      gridState: {
        quotient: quotient,
        activeDigitIndex: i,
        gridRows: JSON.parse(JSON.stringify(gridHistory))
      }
    });
    
    quotient += qDigNext.toString();
    
    const subCellsNext = new Array(dLen + 1).fill('');
    const prodNextStr = prodNext.toString();
    const rightColNext = i + 1;
    const startColNext = rightColNext - prodNextStr.length + 1;
    if (startColNext - 1 >= 0) {
      subCellsNext[startColNext - 1] = '-';
    }
    for (let j = 0; j < prodNextStr.length; j++) {
      if (startColNext + j <= dLen) {
        subCellsNext[startColNext + j] = prodNextStr[j];
      }
    }
    gridHistory.push({ cells: subCellsNext, isHighlight: true, highlightCols: Array.from({length: prodNextStr.length}, (_, k) => startColNext + k) });
    
    const lineCellsNext = new Array(dLen + 1).fill('');
    const lineStartNext = Math.max(0, startColNext - 1);
    for (let col = lineStartNext; col <= rightColNext; col++) {
      lineCellsNext[col] = '—';
    }
    gridHistory.push({ cells: lineCellsNext, isLine: true });
    
    const remCellsNext = new Array(dLen + 1).fill('');
    const remNextStr = remNext.toString();
    const remStartColNext = rightColNext - remNextStr.length + 1;
    for (let j = 0; j < remNextStr.length; j++) {
      if (remStartColNext + j <= dLen) {
        remCellsNext[remStartColNext + j] = remNextStr[j];
      }
    }
    gridHistory.push({ cells: remCellsNext });
    
    steps.push({
      type: 'auto_show',
      title: 'გამრავლება და გამოკლება',
      description: `გავამრავლოთ: ${qDigNext} × ${pNum2} = ${prodNext}. გამოვაკლოთ ${activeRem}-ს მიღებული ნამრავლი: ${activeRem} - ${prodNext} = ${remNext}. მივიღეთ ნაშთი ${remNext}.`,
      expectedAnswer: '',
      promptLabel: '',
      hint: '',
      gridState: {
        quotient: quotient,
        activeDigitIndex: i,
        gridRows: JSON.parse(JSON.stringify(gridHistory))
      }
    });
    
    activeRem = remNext;
    i++;
  }
  
  steps.push({
    type: 'done',
    title: 'გილოცავ! 🎉',
    description: `გაყოფა წარმატებულად დასრულებულია! განაყოფია ${quotient}.${activeRem > 0 ? ` ნაშთია ${activeRem}.` : ' ნაშთი არ დაგვრჩა (გაიყო უნაშთოდ).'}` ,
    expectedAnswer: '',
    promptLabel: '',
    hint: '',
    gridState: {
      quotient: quotient,
      activeDigitIndex: dLen,
      gridRows: JSON.parse(JSON.stringify(gridHistory))
    }
  });
  
  return steps;
}

export default function ColumnDivisionView({ isMobileView }: ColumnDivisionViewProps) {
  const [num1, setNum1] = useState(948);
  const [num2, setNum2] = useState(4);
  const [stepIdx, setStepIdx] = useState(0);
  const [custom1, setCustom1] = useState('');
  const [custom2, setCustom2] = useState('');
  const [divSubMode, setDivSubMode] = useState<'ones' | 'tens' | 'all_steps' | 'practice'>('ones');
  
  const [practiceNum1, setPracticeNum1] = useState(948);
  const [practiceNum2, setPracticeNum2] = useState(4);
  const [practiceStepIdx, setPracticeStepIdx] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [practiceStatus, setPracticeStatus] = useState<'none' | 'success' | 'error'>('none');
  const [practiceShowHint, setPracticeShowHint] = useState(false);
  const [practiceCustom1, setPracticeCustom1] = useState('');
  const [practiceCustom2, setPracticeCustom2] = useState('');

  const resetPractice = (pVal1: number, pVal2: number) => {
    setPracticeNum1(pVal1);
    setPracticeNum2(pVal2);
    setPracticeCustom1(pVal1.toString());
    setPracticeCustom2(pVal2.toString());
    setPracticeStepIdx(0);
    setPracticeAnswer('');
    setPracticeStatus('none');
    setPracticeShowHint(false);
  };

  const practiceSteps = useMemo(() => {
    return generatePracticeSequence(practiceNum1, practiceNum2);
  }, [practiceNum1, practiceNum2]);

  const handlePracticeCheck = () => {
    const currentStep = practiceSteps[practiceStepIdx];
    if (!currentStep) return;
    
    const ansClean = practiceAnswer.trim();
    if (ansClean === currentStep.expectedAnswer) {
      setPracticeStatus('success');
    } else {
      setPracticeStatus('error');
    }
  };

  const handlePracticeNext = () => {
    if (practiceStepIdx < practiceSteps.length - 1) {
      setPracticeStepIdx(prev => prev + 1);
      setPracticeAnswer('');
      setPracticeStatus('none');
      setPracticeShowHint(false);
    }
  };

  const divisionDownloadRef = useRef<HTMLDivElement>(null);

  const getRomanNumeral = (num: number): string => {
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
    return roman[num] || `${num + 1}`;
  };

  const handleDownloadDivisionImage = () => {
    if (divisionDownloadRef.current) {
      const isAllSteps = divSubMode === 'all_steps';
      toJpeg(divisionDownloadRef.current, {
        backgroundColor: '#ffffff',
        filter: (node: any) => {
          if (node.tagName === 'BUTTON' || (node.classList && (node.classList.contains('no-download') || node.classList.contains('download-btn')))) {
            return false;
          }
          return true;
        },
        style: {
          borderRadius: isAllSteps ? '0px' : '24px',
          padding: isAllSteps ? '24px' : '32px',
          width: isAllSteps ? 'auto' : '600px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
        },
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        const fileSuffix = isAllSteps ? 'nabij_nabij' : `biji_${stepIdx + 1}`;
        link.download = `ganacileba_gaqofa_${num1}_da_${num2}_${fileSuffix}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading image:', err);
      });
    }
  };

  useEffect(() => {
    setCustom1(num1.toString());
    setCustom2(num2.toString());
  }, []);

  const generateNewProblem = (modeOverride?: 'ones' | 'tens' | 'all_steps') => {
    const activeSubMode = modeOverride || divSubMode;
    let d = 4;
    let q = 237;
    if (activeSubMode === 'ones' || (activeSubMode === 'all_steps' && num2 < 10)) {
      d = Math.floor(Math.random() * 8) + 2; 
      q = Math.floor(Math.random() * 230) + 12; 
    } else {
      d = Math.floor(Math.random() * 89) + 11; 
      q = Math.floor(Math.random() * 80) + 12; 
    }
    const n1 = q * d;
    setNum1(n1);
    setNum2(d);
    setCustom1(n1.toString());
    setCustom2(d.toString());
    setStepIdx(0);
  };

  const handleCustom1 = (val: string) => {
    setCustom1(val);
    const n = parseInt(val);
    if (!isNaN(n) && n > 0 && n < 10000) {
      setNum1(n);
      setStepIdx(0);
    }
  };

  const handleCustom2 = (val: string) => {
    setCustom2(val);
    const n = parseInt(val);
    if (!isNaN(n) && n > 1 && n < 100) {
      setNum2(n);
      setStepIdx(0);
    }
  };

  const applyCustom = () => {
    const n1 = parseInt(custom1);
    const n2 = parseInt(custom2);
    if (!isNaN(n1) && !isNaN(n2) && n1 > 0 && n2 > 1) {
      if (n1 < 10000 && n2 < 100) {
        setNum1(n1);
        setNum2(n2);
        setStepIdx(0);
      } else {
        alert("რიცხვი 1 უნდა იყოს 9999-მდე, ხოლო რიცხვი 2 (გამყოფი) 99-მდე");
      }
    }
  };

  const { stepList } = useMemo(() => {
    const divStr = num1.toString();
    const dLen = divStr.length;
    
    interface DivWalkStep {
      explanation: string;
      quotient: string;
      activeDigitIndex: number;
      gridRows: { cells: string[]; isLine?: boolean; isHighlight?: boolean; highlightCols?: number[] }[];
      isPullDown?: boolean;
      pullDownCol?: number;
    }
    
    const steps: DivWalkStep[] = [];
    const gridHistory: { cells: string[]; isLine?: boolean; isHighlight?: boolean, highlightCols?: number[] }[] = [];

    let currentVal = 0;
    let quotient = '';
    
    let firstChunk = '';
    let startIdx = 0;
    while (startIdx < dLen) {
      firstChunk += divStr[startIdx];
      const val = parseInt(firstChunk);
      if (val >= num2 || startIdx === dLen - 1) {
        break;
      }
      startIdx++;
    }

    currentVal = parseInt(firstChunk);
    const qDigit = Math.floor(currentVal / num2);
    const product = qDigit * num2;
    const rem = currentVal - product;
    quotient += qDigit.toString();

    let explanation1 = '';
    if (startIdx > 0) {
      explanation1 = `გაყოფას ვიწყებთ მარცხნიდან მარჯვნივ. რადგან პირველი ციფრი ${divStr[0]} ნაკლებია ${num2}-ზე, ავიღოთ პირველი ორი ციფრი და მივიღებთ ${currentVal}-ს. ვამბობთ: რამდენჯერ მოთავსდება ${currentVal}-ში ${num2}? განაყოფს, ${qDigit}-ს ვწერთ პასუხში;`;
    } else {
      explanation1 = `გაყოფას ვიწყებთ მარცხნიდან მარჯვნივ. ავიღოთ ${currentVal}, ვამბობთ: რამდენჯერ მოთავსდება ${currentVal}-ში ${num2}? განაყოფს, ${qDigit}-ს ვწერთ პასუხში;`;
    }

    const subCells = new Array(dLen + 1).fill('');
    const prodStr = product.toString();
    const rightCol = startIdx + 1;
    const startCol = rightCol - prodStr.length + 1;
    
    if (startCol - 1 >= 0) {
      subCells[startCol - 1] = '-';
    }
    for (let j = 0; j < prodStr.length; j++) {
      if (startCol + j <= dLen) {
        subCells[startCol + j] = prodStr[j];
      }
    }
    gridHistory.push({ cells: subCells, isHighlight: true, highlightCols: Array.from({length: prodStr.length}, (_, k) => startCol + k) });

    const lineCells = new Array(dLen + 1).fill('');
    const lineStart = Math.max(0, startCol - 1);
    for (let col = lineStart; col <= rightCol; col++) {
      lineCells[col] = '—';
    }
    gridHistory.push({ cells: lineCells, isLine: true });

    const remCells = new Array(dLen + 1).fill('');
    const remStr = rem.toString();
    const remStartCol = rightCol - remStr.length + 1;
    for (let j = 0; j < remStr.length; j++) {
      if (remStartCol + j <= dLen) {
        remCells[remStartCol + j] = remStr[j];
      }
    }
    gridHistory.push({ cells: remCells });

    steps.push({
      explanation: explanation1,
      quotient: quotient,
      activeDigitIndex: startIdx,
      gridRows: JSON.parse(JSON.stringify(gridHistory))
    });

    let i = startIdx + 1;
    let activeRem = rem;

    while (i < dLen) {
      const nextDigit = divStr[i];
      const nextDigitVal = parseInt(nextDigit);
      
      const lastRow = gridHistory[gridHistory.length - 1];
      lastRow.cells[i + 1] = nextDigit;

      activeRem = activeRem * 10 + nextDigitVal;

      steps.push({
        explanation: `ჩამოვიტანოთ მომდევნო ციფრი ${nextDigit} და მივიღებთ ${activeRem}-ს.`,
        quotient: quotient,
        activeDigitIndex: i,
        gridRows: JSON.parse(JSON.stringify(gridHistory)),
        isPullDown: true,
        pullDownCol: i + 1
      });

      const qDigNext = Math.floor(activeRem / num2);
      const prodNext = qDigNext * num2;
      const remNext = activeRem - prodNext;
      quotient += qDigNext.toString();

      const subCellsNext = new Array(dLen + 1).fill('');
      const prodNextStr = prodNext.toString();
      const rightColNext = i + 1;
      const startColNext = rightColNext - prodNextStr.length + 1;

      if (startColNext - 1 >= 0) {
        subCellsNext[startColNext - 1] = '-';
      }
      for (let j = 0; j < prodNextStr.length; j++) {
        if (startColNext + j <= dLen) {
          subCellsNext[startColNext + j] = prodNextStr[j];
        }
      }
      gridHistory.push({ cells: subCellsNext, isHighlight: true, highlightCols: Array.from({length: prodNextStr.length}, (_, k) => startColNext + k) });

      const lineCellsNext = new Array(dLen + 1).fill('');
      const lineStartNext = Math.max(0, startColNext - 1);
      for (let col = lineStartNext; col <= rightColNext; col++) {
        lineCellsNext[col] = '—';
      }
      gridHistory.push({ cells: lineCellsNext, isLine: true });

      const remCellsNext = new Array(dLen + 1).fill('');
      const remNextStr = remNext.toString();
      const remStartColNext = rightColNext - remNextStr.length + 1;
      for (let j = 0; j < remNextStr.length; j++) {
        if (remStartColNext + j <= dLen) {
          remCellsNext[remStartColNext + j] = remNextStr[j];
        }
      }
      gridHistory.push({ cells: remCellsNext });

      let explanationNext = `ვეკითხებით: რამდენჯერ მოთავსდება ${activeRem}-ში ${num2}? პასუხია: ${qDigNext}-ჯერ. ვწერთ ${qDigNext}-ს განაყოფში. `;
      explanationNext += `გავამრავლოთ: ${qDigNext} × ${num2} = ${prodNext}. `;
      explanationNext += `${activeRem}-ს გამოვაკლოთ ${prodNext}, ნაშთად მივიღებთ ${remNext}-ს.`;

      steps.push({
        explanation: explanationNext,
        quotient: quotient,
        activeDigitIndex: i,
        gridRows: JSON.parse(JSON.stringify(gridHistory))
      });

      activeRem = remNext;
      i++;
    }

    steps.push({
      explanation: `გაყოფა წარმატებით დასრულდა! 🎉 განაყოფია ${quotient}${activeRem > 0 ? `, ხოლო ნაშთია ${activeRem}` : ''}.`,
      quotient: quotient,
      activeDigitIndex: dLen,
      gridRows: JSON.parse(JSON.stringify(gridHistory))
    });

    return { stepList: steps };
  }, [num1, num2]);

  const activeStep = stepList[Math.min(stepIdx, stepList.length - 1)] || stepList[0];
  const dLen = num1.toString().length;

  const handleNext = () => {
    if (stepIdx < stepList.length - 1) {
      setStepIdx(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (stepIdx > 0) {
      setStepIdx(prev => prev - 1);
    }
  };

  const getDigitColorForDiv = (idx: number, tot: number) => {
    const pos = tot - 1 - idx;
    if (pos === 0) return '#FF9800'; 
    if (pos === 1) return '#2196F3'; 
    if (pos === 2) return '#4CAF50'; 
    if (pos === 3) return '#9C27B0'; 
    return '#607D8B';
  };

  const renderMathGrid = (step: any, isStepByStepMode: boolean = false, overrideNum1?: number, overrideNum2?: number) => {
    const actNum1 = overrideNum1 !== undefined ? overrideNum1 : num1;
    const actNum2 = overrideNum2 !== undefined ? overrideNum2 : num2;
    const digitLen = actNum1.toString().length;
    
    const cellClass = isStepByStepMode 
      ? "w-6 h-8 text-xs sm:text-sm rounded-lg" 
      : "w-9 h-13 md:w-11 md:h-15 text-lg md:text-2xl";
    
    const cellClassRow = isStepByStepMode
      ? "w-6 h-6 text-xs sm:text-sm"
      : "w-9 h-8 md:w-11 md:h-10 text-lg md:text-2xl";
      
    const spaceClass = isStepByStepMode ? "w-6" : "w-9 md:w-11";
    
    const divisorBoxClass = isStepByStepMode
      ? "px-1.5 py-0.5 text-[10px] sm:text-xs rounded-lg"
      : "px-2.5 py-1 text-lg md:text-2xl";

    const isPullDown = step.isPullDown;
    const pullDownCol = step.pullDownCol;

    return (
      <div className={`flex flex-col items-start gap-1.5 md:gap-2.5 font-mono font-extrabold w-full text-left relative overflow-x-auto scrollbar-none select-none ${isStepByStepMode ? '' : 'p-2'}`}>
        <div className="flex items-center gap-1.5 md:gap-2.5 mb-2 flex-wrap md:flex-nowrap">
          <div className="flex gap-1 md:gap-1.5 pt-1.5">
            <div className={`${spaceClass} shrink-0 invisible`} />
            {actNum1.toString().split('').map((char, index) => {
              const isActive = index <= step.activeDigitIndex;
              const isCurrent = index === step.activeDigitIndex;
              const isPulledDownCol = isPullDown && (pullDownCol === index + 1);
              return (
                <motion.div
                  key={`divd-${index}`}
                  animate={(isCurrent && !isStepByStepMode) ? { scale: [1, 1.15, 1] } : {}}
                  className={`relative rounded-xl border flex items-center justify-center shadow-xs text-center transition-all ${cellClass} ${
                    isCurrent 
                      ? 'bg-amber-100 border-amber-400 font-black scale-105' 
                      : (isPulledDownCol 
                        ? 'bg-sky-100 border-sky-400 font-black' 
                        : (isActive ? 'bg-white border-teal-200 text-teal-900 font-extrabold' : 'bg-slate-100 text-slate-400 border-transparent'))
                  }`}
                  style={{ color: getDigitColorForDiv(index, digitLen) }}
                >
                  {char}
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center gap-1 md:gap-1.5 font-black shrink-0">
            <span className="text-slate-400 text-base md:text-xl font-light leading-none select-none">:</span>

            <div className={`flex bg-white border border-slate-250 shadow-3xs rounded-xl text-[#2C7A7B] font-black ${divisorBoxClass}`}>
              {actNum2}
            </div>

            <span className="text-slate-400 text-base md:text-xl font-light leading-none select-none">=</span>

            <div className="flex gap-1">
              {(Math.floor(actNum1 / actNum2)).toString().split('').map((char: string, index: number) => {
                const isPracticeMode = divSubMode === 'practice';
                const isPracticeInputStep = isPracticeMode && step.type === 'input_quotient';
                const isActivePracticeSlot = isPracticeInputStep && index === step.quotient.length;
                const isActive = index < step.quotient.length;

                if (isActivePracticeSlot) {
                  return (
                    <input
                      key={`quot-input-${index}`}
                      type="text"
                      pattern="[0-9]*"
                      inputMode="numeric"
                      maxLength={1}
                      autoFocus
                      value={practiceAnswer}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setPracticeAnswer(val);
                        if (practiceStatus === 'error') {
                          setPracticeStatus('none');
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handlePracticeCheck();
                        }
                      }}
                      disabled={practiceStatus === 'success'}
                      className={`text-center focus:outline-none flex items-center justify-center rounded-xl font-black ${cellClass} ${
                        practiceStatus === 'success'
                          ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-500'
                          : practiceStatus === 'error'
                          ? 'bg-rose-100 text-rose-800 border-2 border-rose-500 animate-[shake_0.5s_ease-in-out]'
                          : 'bg-amber-100 text-amber-955 border-2 border-amber-400 focus:bg-amber-150 focus:border-amber-500 ring-2 ring-amber-200/50'
                      }`}
                      placeholder="?"
                    />
                  );
                }

                const displayChar = isActive 
                  ? step.quotient[index] 
                  : (isPracticeMode && index < step.quotient.length ? step.quotient[index] : "");

                return (
                  <motion.div
                    key={`quot-${index}`}
                    className={`text-center flex items-center justify-center rounded-xl shadow-xs font-black transition-all duration-300 ${cellClass} ${
                      isActive || (isPracticeMode && index < step.quotient.length)
                        ? 'bg-[#38B2AC] text-white border-2 border-[#2C7A7B]' 
                        : 'bg-slate-100 text-slate-300 border border-dashed border-slate-200 opacity-60'
                    }`}
                  >
                    {isActive || (isPracticeMode && index < step.quotient.length) ? displayChar : ""}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {step.gridRows.length > 0 && (
          <div className="flex flex-col gap-0.5 w-full">
            {step.gridRows.map((gridRow: any, rIdx: number) => {
              const cells = gridRow.cells;
              const isHighlight = gridRow.isHighlight;
              const highlightCols = gridRow.highlightCols || [];

              return (
                <div key={`srow-${rIdx}`} className={`flex items-center gap-1 md:gap-1.5 ${isStepByStepMode ? 'h-6 sm:h-7' : 'h-8 md:h-10'}`}>
                  {cells.map((char: string, colIdx: number) => {
                    const isMinus = char === '-';
                    const isDivider = char === '—';
                    const shouldHighlight = isHighlight && highlightCols.includes(colIdx);
                    const isPulledDownCol = isPullDown && (pullDownCol === colIdx);
                    
                    let isDottedLine = false;
                    let isArrowHead = false;
                    if (isPulledDownCol && !isMinus && !isDivider) {
                      const landingRowIdx = step.gridRows.findIndex((row: any) => {
                        const cellVal = row.cells[colIdx];
                        return cellVal && /[0-9]/.test(cellVal);
                      });
                      if (landingRowIdx !== -1) {
                        if (rIdx < landingRowIdx) {
                          isDottedLine = true;
                        } else if (rIdx === landingRowIdx) {
                          isArrowHead = true;
                        }
                      } else {
                        if (rIdx < step.gridRows.length - 1) {
                          isDottedLine = true;
                        } else {
                          isArrowHead = true;
                        }
                      }
                    }

                    return (
                      <div
                        key={`scell-${rIdx}-${colIdx}`}
                        className={`relative flex items-center justify-center text-center ${cellClassRow} ${
                          isMinus 
                            ? `text-[#E53E3E] font-black relative select-none ${isStepByStepMode ? 'text-xs -translate-y-[4px]' : 'text-lg md:text-2xl -translate-y-[8px] md:-translate-y-[12px]'}` 
                            : isDivider ? 'text-slate-350 font-normal leading-none' : 
                            shouldHighlight ? 'text-[#38B2AC] font-black' : 'text-slate-700 font-bold'
                        }`}
                        style={{
                          color: (!isMinus && !isDivider && colIdx > 0 && !shouldHighlight) ? getDigitColorForDiv(colIdx - 1, digitLen) : undefined
                        }}
                      >
                        {isDivider ? '————' : char}

                        {isDottedLine && (
                          <div className="absolute inset-y-0 left-1/2 w-0 border-l-2 border-dotted border-blue-400 opacity-60 -translate-x-1/2 pointer-events-none z-10" />
                        )}
                        {isArrowHead && (
                          <div className={`absolute ${isStepByStepMode ? '-top-3 text-[10px] sm:text-xs' : '-top-4 md:-top-5 text-xs sm:text-sm'} left-1/2 -translate-x-1/2 text-blue-500 font-sans font-black leading-none select-none z-20 pointer-events-none`}>
                            ↓
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col gap-6 font-sans">
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full max-w-2xl mx-auto justify-between border border-slate-200">
        <button
          onClick={() => {
            setDivSubMode('ones');
            generateNewProblem('ones');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            divSubMode === 'ones' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ერთნიშნა გამყოფზე ➗
        </button>
        <button
          onClick={() => {
            setDivSubMode('tens');
            generateNewProblem('tens');
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            divSubMode === 'tens' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-450 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ორნიშნა გამყოფზე ⚡
        </button>
        <button
          onClick={() => setDivSubMode('all_steps')}
          className={`flex-1 py-3 px-2 rounded-xl font-bold text-[10px] sm:text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            divSubMode === 'all_steps' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-650 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ნაბიჯ-ნაბიჯ გაყოფა 🗂️
        </button>
        <button
          onClick={() => {
            setDivSubMode('practice');
            resetPractice(num1, num2);
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            divSubMode === 'practice' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-650 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ვარჯიში ✏️
        </button>
      </div>

      {divSubMode !== 'practice' && (
        <div className="bg-teal-50/50 border border-teal-100 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-3xs max-w-4xl mx-auto w-full">
          <div className="flex flex-col gap-1 text-left">
            <span className="font-extrabold text-[#2C7A7B] text-sm font-sans flex items-center gap-1.5">
              ✍️ ჩაწერე შენი მაგალითი
            </span>
            <p className="text-xs font-bold text-slate-550 font-sans leading-relaxed">
              შეიყვანე სასურველი გასაყოფი და გამყოფი, რომ ნახო გაყოფის სრული პროცესი ნაბიჯ-ნაბიჯ (მაქს. 9999-მდე):
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider text-center">გასაყოფი</label>
              <input
                type="number"
                placeholder="მაგ. 948"
                value={custom1}
                onChange={(e) => handleCustom1(e.target.value)}
                className="w-24 p-2.5 rounded-xl border border-slate-200 text-center font-bold text-sm bg-white shadow-3xs outline-none focus:border-[#38B2AC] transition-all text-slate-800"
              />
            </div>
            <span className="font-black text-slate-400 text-lg mt-3">:</span>
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider text-center">გამყოფი</label>
              <input
                type="number"
                placeholder="მაგ. 4"
                value={custom2}
                onChange={(e) => handleCustom2(e.target.value)}
                className="w-20 p-2.5 rounded-xl border border-slate-200 text-center font-bold text-sm bg-white shadow-3xs outline-none focus:border-[#38B2AC] transition-all text-slate-800"
              />
            </div>
            <button
              onClick={applyCustom}
              className="mt-4 bg-[#2C7A7B] hover:bg-[#235E60] text-white px-5 py-3 rounded-xl font-extrabold text-xs transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              ჩაწერა 🚀
            </button>
          </div>
        </div>
      )}

      <div className="w-full">
        {divSubMode === 'practice' ? (
          <div className="flex flex-col gap-6 w-full animate-fadeIn pb-8">
            <div className="bg-[#EBF8FF] border border-blue-200 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-3xs w-full max-w-4xl mx-auto">
              <div className="flex flex-col gap-1 text-left">
                <span className="font-extrabold text-[#2B6CB0] text-sm font-sans flex items-center gap-1.5">
                  ✏️ გაყოფის პრაქტიკული ვარჯიში
                </span>
                <p className="text-xs font-bold text-slate-700 font-sans leading-relaxed">
                  ჩაწერე ნებისმიერი გასაყოფი და გამყოფი, შემდეგ კი ნაბიჯ-ნაბიჯ თავად შეასრულე გაყოფა!
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1 text-left animate-none">
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-wider text-center">გასაყოფი</label>
                  <input
                    type="number"
                    placeholder="მაგ. 948"
                    value={practiceCustom1}
                    onChange={(e) => setPracticeCustom1(e.target.value)}
                    className="w-24 p-2.5 rounded-xl border border-slate-200 text-center font-bold text-sm bg-white shadow-3xs outline-none focus:border-[#2B6CB0] transition-all text-slate-800"
                  />
                </div>
                <span className="font-black text-slate-400 text-lg mt-3">:</span>
                <div className="flex flex-col gap-1 text-left animate-none">
                  <label className="text-[9px] font-black text-slate-450 uppercase tracking-wider text-center">გამყოფი</label>
                  <input
                    type="number"
                    placeholder="მაგ. 4"
                    value={practiceCustom2}
                    onChange={(e) => setPracticeCustom2(e.target.value)}
                    className="w-20 p-2.5 rounded-xl border border-slate-200 text-center font-bold text-sm bg-white shadow-3xs outline-none focus:border-[#2B6CB0] transition-all text-slate-800"
                  />
                </div>
                <button
                  onClick={() => {
                    const n1 = parseInt(practiceCustom1);
                    const n2 = parseInt(practiceCustom2);
                    if (isNaN(n1) || isNaN(n2) || n1 <= 0 || n2 <= 0) {
                      alert("გთხოვთ შეიყვანოთ სწორი დადებითი რიცხვები");
                      return;
                    }
                    if (n1 > 9999 || n2 > 99) {
                      alert("რიცხვი 1 უნდა იყოს 9999-მდე, ხოლო რიცხვი 2 (გამყოფი) 99-მდე");
                      return;
                    }
                    resetPractice(n1, n2);
                  }}
                  className="mt-4 bg-[#2B6CB0] hover:bg-[#2C5282] text-white px-5 py-3 rounded-xl font-extrabold text-xs shadow-3xs cursor-pointer transition-all whitespace-nowrap"
                >
                  ჩაწერა 🚀
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
              <div className="flex items-center justify-between w-full px-1">
                <span className="text-[11px] font-black tracking-widest text-[#2C7A7B] uppercase bg-[#E6FFFA] px-3.5 py-1.5 rounded-full font-sans shadow-3xs">
                  {practiceSteps[practiceStepIdx]?.type === 'done'
                    ? 'დასრულებულია 🎉'
                    : `ნაბიჯი ${practiceStepIdx + 1} / ${practiceSteps.length - 1}`}
                </span>

                <button
                  onClick={() => resetPractice(practiceNum1, practiceNum2)}
                  className="text-xs font-extrabold text-[#2C7A7B] hover:text-[#235E60] bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
                >
                  <RotateCcw size={13} />
                  თავიდან დაწყება
                </button>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-150 shadow-md w-full flex flex-col items-center justify-center min-h-[300px] overflow-x-auto">
                <div className="w-full flex items-center justify-center">
                  {practiceSteps[practiceStepIdx] ? (
                    renderMathGrid(practiceSteps[practiceStepIdx].gridState, false, practiceNum1, practiceNum2)
                  ) : (
                    <span className="text-sm font-bold text-slate-405">ჩატვირთვა...</span>
                  )}
                </div>
              </div>

              {practiceSteps[practiceStepIdx] && (
                <div className="w-full bg-slate-50 border border-slate-150 p-6 rounded-2xl flex flex-col gap-4 text-center shadow-3xs text-center justify-center items-center">
                  {practiceSteps[practiceStepIdx].type !== 'done' ? (
                    <>
                      <div className="flex flex-col gap-1 text-center justify-center items-center">
                        <span className="text-xs font-black text-[#2D3748] uppercase tracking-wider font-sans opacity-70 block">
                          {practiceSteps[practiceStepIdx].title}
                        </span>
                        <p className="text-sm sm:text-base font-bold text-[#1A202C] font-sans leading-relaxed block max-w-lg">
                          {practiceSteps[practiceStepIdx].description}
                        </p>
                      </div>

                      <div className="flex flex-col items-center gap-3 w-full animate-fadeIn text-center">
                        {practiceSteps[practiceStepIdx].type === 'input_quotient' ? (
                          <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center text-center">
                            {practiceStatus !== 'success' ? (
                              <button
                                onClick={handlePracticeCheck}
                                className="bg-[#38B2AC] hover:bg-[#2C7A7B] text-white px-8 py-3 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-all whitespace-nowrap tracking-wider flex items-center justify-center gap-1.5 w-full sm:w-auto"
                              >
                                შემოწმება ✅
                              </button>
                            ) : (
                              <button
                                onClick={handlePracticeNext}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-all whitespace-nowrap tracking-wider flex items-center justify-center gap-1.5 w-full sm:w-auto animate-pulse"
                              >
                                შემდეგი ➡️
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={handlePracticeNext}
                            className="bg-sky-500 hover:bg-sky-600 text-white px-10 py-3 rounded-xl font-bold text-sm shadow-md cursor-pointer transition-all whitespace-nowrap tracking-wider flex items-center justify-center gap-1.5 w-full sm:w-auto mx-auto"
                          >
                            შემდეგი ➡️
                          </button>
                        )}

                        {practiceStatus === 'success' && practiceSteps[practiceStepIdx].type === 'input_quotient' && (
                          <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-emerald-50 border border-emerald-200 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black text-emerald-950 font-sans text-center w-full block"
                          >
                            🌟 ყოჩაღ! სწორია. დააჭირე "შემდეგი" გასაგრძელებლად
                          </motion.div>
                        )}

                        {practiceStatus === 'error' && practiceSteps[practiceStepIdx].type === 'input_quotient' && (
                          <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-rose-50 border border-rose-200 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black text-rose-900 font-sans text-center w-full block"
                          >
                            ❌ არასწორია. სცადე თავიდან!
                          </motion.div>
                        )}

                        <div className="mt-1 pb-1 w-full text-center">
                          {practiceShowHint ? (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="px-5 py-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-bold leading-relaxed font-sans text-center max-w-md mx-auto shadow-3xs block"
                            >
                              💡 <b>მინიშნება:</b> {practiceSteps[practiceStepIdx].hint}
                            </motion.div>
                          ) : (
                            <button
                              onClick={() => setPracticeShowHint(true)}
                              className="text-xs font-black text-teal-600 hover:text-teal-800 underline transition-all cursor-pointer font-sans"
                            >
                              მინიშნების ჩვენება 💡
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-4 text-center mt-3 border-t border-slate-100 pt-5 animate-fadeIn w-full">
                      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-3xl animate-bounce shadow-inner mx-auto">
                        🏆
                      </div>
                      <span className="text-xl font-sans font-black text-emerald-800 animate-pulse block">
                        ვარჯიში დასრულდა!
                      </span>
                      <p className="text-xs sm:text-sm font-sans font-bold text-slate-600 px-2 leading-relaxed block max-w-lg mx-auto">
                        შენ წარმატებით გაიარე გაყოფის ყველა ნაბიჯი და დამოუკიდებლად მიიღე სწორი პასუხი. ყოჩაღ! 🌟
                      </p>
                      
                      <div className="flex flex-wrap items-center justify-center gap-3 mt-2 w-full max-w-md">
                        <button
                          onClick={() => resetPractice(practiceNum1, practiceNum2)}
                          className="flex-1 min-w-[140px] bg-[#E2E8F0] hover:bg-[#CBD5E1] text-slate-800 py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer shadow-3xs"
                        >
                          🔄 იგივე თავიდან
                        </button>
                        <button
                          onClick={() => {
                            const list = [
                              [125, 5], [432, 4], [891, 9], [945, 7], 
                              [1512, 12], [2856, 14], [3015, 67]
                            ];
                            const choice = list[Math.floor(Math.random() * list.length)];
                            resetPractice(choice[0], choice[1]);
                          }}
                          className="flex-1 min-w-[140px] bg-[#38B2AC] hover:bg-[#2C7A7B] text-white py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer shadow-3xs"
                        >
                          🚀 სხვა მაგალითი
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        ) : divSubMode === 'all_steps' ? (
          <div className="flex flex-col gap-6 w-full text-center items-center justify-center">
            <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl text-xs sm:text-sm font-semibold text-purple-950 leading-relaxed text-center shadow-xs w-full max-w-3xl">
              აქ მოცემულია გაყოფის სრული პროცესი ნაბიჯ-ნაბიჯ. შეგიძლიათ ჩამოტვირთოთ როგორც ერთიანი სურათი!
            </div>

            <div 
              ref={divisionDownloadRef} 
              className="p-6 bg-white rounded-[28px] border-3 border-purple-500 shadow-xl overflow-x-auto scrollbar-thin scrollbar-thumb-purple-300 w-full"
            >
              <div className="flex gap-0 min-w-max divide-x-2 divide-purple-200">
                {stepList.map((step, idx) => {
                  const stepNumGe = getRomanNumeral(idx);
                  return (
                    <div 
                      key={`allstep-${idx}`} 
                      className="px-6 py-4 flex flex-col gap-5 w-[280px]"
                    >
                      <div className="flex flex-col gap-1.5 select-none min-h-[140px] text-left">
                        <span className="text-purple-700 font-black text-lg font-sans flex items-center gap-1">
                          🗂️ {stepNumGe} ნაბიჯი
                        </span>
                        <p className="text-xs font-bold font-sans text-slate-705 leading-relaxed">
                          {step.explanation}
                        </p>
                      </div>

                      <div className="w-full h-[2px] bg-purple-500 opacity-80" />

                      <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-101 flex items-center justify-center w-full min-h-[220px]">
                        {renderMathGrid(step, true)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-center mt-2">
              <button
                onClick={handleDownloadDivisionImage}
                className="px-6 py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Download size={15} />
                სრული ნაბიჯ-ნაბიჯ სურათის ჩამოტვირთვა (JPG) 📥
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
            <div className="p-5 bg-[#E6FFFA] border border-teal-100 rounded-2xl text-sm md:text-base font-semibold text-teal-950 leading-relaxed min-h-[84px] shadow-sm flex items-center text-left">
              {activeStep.explanation}
            </div>

            <div className="flex flex-col items-center justify-center p-6 md:p-12 bg-slate-50/50 rounded-3xl border border-slate-200/60 shadow-inner min-h-[380px] relative overflow-x-auto scrollbar-none select-none gap-8">
              <div className="flex flex-col items-center justify-center gap-8 w-full max-w-full">
                <div className="flex flex-col items-center gap-8 w-full max-w-full text-left">
                  <div ref={divisionDownloadRef} className="flex flex-col items-start gap-3 md:gap-4 font-mono text-2xl md:text-4xl font-extrabold p-5 md:p-7 bg-white rounded-[24px] border border-slate-150 shadow-md w-full overflow-x-auto scrollbar-none text-left">
                    {renderMathGrid(activeStep, false)}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <button
                onClick={handlePrev}
                disabled={stepIdx === 0}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-900 disabled:opacity-30 disabled:pointer-events-none text-white rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ChevronLeft size={14} />
                უკან
              </button>
              <div className="text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-200/50 px-3 py-1.5 rounded-lg font-sans">
                ბიჯი {stepIdx + 1} / {stepList.length}
              </div>
              <button
                onClick={handleNext}
                disabled={stepIdx === stepList.length - 1}
                className={`px-6 py-3 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                  stepIdx === stepList.length - 1
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-[#FFD54F] hover:bg-[#FFCA28] text-slate-800'
                }`}
              >
                შემდეგი
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex justify-center -mt-2">
              <button
                onClick={handleDownloadDivisionImage}
                className="px-6 py-3.5 bg-[#38B2AC]/10 hover:bg-[#38B2AC]/20 text-[#2C7A7B] border border-[#38B2AC]/30 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Download size={15} />
                მაგალითის JPG ჩამოტვირთვა 📥
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
