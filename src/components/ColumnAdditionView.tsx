/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { toJpeg } from 'html-to-image';
import { motion } from 'motion/react';
import { RotateCcw, Download } from 'lucide-react';

interface ColumnAdditionViewProps {
  isMobileView: boolean;
}

export default function ColumnAdditionView({ isMobileView }: ColumnAdditionViewProps) {
  const [num1, setNum1] = useState(347);
  const [num2, setNum2] = useState(286);
  const [step, setStep] = useState(0); 
  const [custom1, setCustom1] = useState('');
  const [custom2, setCustom2] = useState('');

  const additionDownloadRef = useRef<HTMLDivElement>(null);

  const handleDownloadAdditionImage = () => {
    if (additionDownloadRef.current) {
      toJpeg(additionDownloadRef.current, {
        backgroundColor: '#ffffff',
        filter: (node: any) => {
          if (node.tagName === 'BUTTON' || (node.classList && (node.classList.contains('no-download') || node.classList.contains('download-btn')))) {
            return false;
          }
          return true;
        },
        style: {
          borderRadius: '24px',
          padding: '32px',
          width: '380px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        },
        width: 380,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `kveshmicerit_shekreba_${num1}_da_${num2}_biji_${step}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading addition image:', err);
      });
    }
  };

  useEffect(() => {
    setCustom1(num1.toString());
    setCustom2(num2.toString());
  }, []);

  const generateNewProblem = () => {
    const n1 = Math.floor(Math.random() * 899) + 100;
    const n2 = Math.floor(Math.random() * 899) + 100;
    setNum1(n1);
    setNum2(n2);
    setCustom1(n1.toString());
    setCustom2(n2.toString());
    setStep(0);
  };

  const handleCustom1 = (val: string) => {
    setCustom1(val);
    const n = parseInt(val);
    if (!isNaN(n) && n > 0 && n < 10000) {
      setNum1(n);
      setStep(0);
    }
  };

  const handleCustom2 = (val: string) => {
    setCustom2(val);
    const n = parseInt(val);
    if (!isNaN(n) && n > 0 && n < 10000) {
      setNum2(n);
      setStep(0);
    }
  };

  const applyCustom = () => {
    const n1 = parseInt(custom1);
    const n2 = parseInt(custom2);
    if (!isNaN(n1) && !isNaN(n2) && n1 > 0 && n2 > 0) {
      if (n1 < 10000 && n2 < 10000) {
        setNum1(n1);
        setNum2(n2);
        setStep(0);
      } else {
        alert("რიცხვები არ უნდა აღემატებოდეს 4 ნიშნას (9999)");
      }
    }
  };

  const maxLength = Math.min(4, Math.max(num1.toString().length, num2.toString().length, 1));
  const digits1 = useMemo(() => num1.toString().padStart(maxLength, '0').split('').map(Number), [num1, maxLength]);
  const digits2 = useMemo(() => num2.toString().padStart(maxLength, '0').split('').map(Number), [num2, maxLength]);
  
  const { columnSums, columnCarries, resultDigits } = useMemo(() => {
    const sums = new Array(maxLength).fill(0);
    const carries = new Array(maxLength + 1).fill(0); 
    const resDigits = new Array(maxLength).fill(0);

    for (let i = maxLength - 1; i >= 0; i--) {
      const d1 = digits1[i];
      const d2 = digits2[i];
      const carryIn = carries[i + 1] || 0;
      const colSum = d1 + d2 + carryIn;
      sums[i] = colSum;
      carries[i] = Math.floor(colSum / 10);
      resDigits[i] = colSum % 10;
    }
    return { columnSums: sums, columnCarries: carries, resultDigits: resDigits };
  }, [digits1, digits2, maxLength]);

  const sumResult = num1 + num2;

  const getExplanation = () => {
    if (step === 0) return `დავიწყოთ ${num1} + ${num2}-ის შეკრება ქვეშმიწერით. რიცხვებს ვწერთ ერთმანეთის ქვეშ ისე, რომ შესაბამისი თანრიგები სწორხაზოვნად დაემთხვეს.`;
    if (step <= maxLength) {
      const colIdx = maxLength - step;
      const isLastCol = colIdx === 0;
      const d1 = digits1[colIdx];
      const d2 = digits2[colIdx];
      const carryIn = columnCarries[colIdx + 1] || 0;
      const colSum = columnSums[colIdx];
      const resDigit = resultDigits[colIdx];
      const carryOut = columnCarries[colIdx];

      const getColName = (idx: number) => {
        const distFromRight = maxLength - 1 - idx;
        if (distFromRight === 0) return 'ერთეულების';
        if (distFromRight === 1) return 'ათეულების';
        if (distFromRight === 2) return 'ასეულების';
        if (distFromRight === 3) return 'ათასეულების';
        return 'თანრიგის';
      };

      const colName = getColName(colIdx);
      let t = `დავიწყოთ ${colName} სვეტიდან: ${d1} + ${d2} = ${d1 + d2}.`;
      if (carryIn > 0) {
        t = `შევკრიბოთ ${colName}: ${d1} + ${d2} = ${d1 + d2}. ვუმატებთ წინა ბიჯიდან დამახსოვრებულ 1-ს: ${d1 + d2} + 1 = ${colSum}.`;
      }
      if (carryOut > 0) {
        if (isLastCol) {
          t += ` ვწერთ ${resDigit}-ს ${colName} ქვეშ და დამატებით 1-ს მარცხნივ.`;
        } else {
          t += ` რადგან ჯამი მეტია ან ტოლია 10-ზე, ვწერთ ${resDigit}-ს, ხოლო 1-ს გადავიტანთ შემდეგ სვეტში დასამახსოვრებლად.`;
        }
      } else {
        t += ` ვწერთ ${resDigit}-ს ${colName} ქვეშ.`;
      }
      return t;
    }
    return `ჯამი მიღებულია! ${num1} + ${num2} = ${sumResult}. შეკრება წარმატებით დასრულდა! 🎉`;
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 font-sans">
      <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl w-full max-w-4xl text-left flex flex-col md:flex-row gap-8">
        
        <div className="flex flex-col gap-5 w-full md:w-80">
          <h2 className="text-xl font-black text-[#1D4044]">ქვეშმიწერით შეკრება ➕</h2>
          <p className="text-xs text-slate-500 font-bold leading-relaxed">
            დაინახეთ შეკრების ყოველი ნაბიჯი: თანრიგების დაჯგუფება, ნაშთების გადატანა და საბოლოო ჯამის მიღება.
          </p>

          <div className="flex flex-col gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-150">
            <div className="text-[10px] font-black text-slate-405 uppercase tracking-widest text-left">შენი მაგალითი</div>
            <div className="flex items-center gap-2">
              <input 
                type="number"
                placeholder="347"
                value={custom1}
                onChange={e => handleCustom1(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 text-center font-bold text-sm bg-white text-slate-800"
              />
              <span className="font-extrabold text-slate-400 text-lg">+</span>
              <input 
                type="number"
                placeholder="286"
                value={custom2}
                onChange={e => handleCustom2(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 text-center font-bold text-sm bg-white text-slate-800"
              />
            </div>
            <button 
              onClick={applyCustom}
              className="w-full bg-[#38B2AC] hover:bg-[#2C7A7B] text-white py-2.5 rounded-xl font-bold text-xs shadow-sm cursor-pointer transition-all"
            >
              ჩაწერა და დაწყება
            </button>
          </div>

          <button 
            onClick={generateNewProblem}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-xs py-3 rounded-xl border border-slate-150 cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} />
            შემთხვევითი რიცხვები
          </button>
        </div>

        <div className="flex-grow flex flex-col items-center justify-center">
          <div className="text-xs text-teal-850 bg-[#E6FFFA] px-4 py-1.5 rounded-full uppercase tracking-wider font-extrabold mb-6 shadow-sm self-center border border-teal-100">
            ბიჯი {step} / {maxLength + 1}: {
              step === 0 ? 'საწყისი მდგომარეობა' :
              step <= maxLength ? (
                (maxLength - step === 0 ? 'ერთეულების' :
                 maxLength - step === 1 ? 'ათეულების' :
                 maxLength - step === 2 ? 'ასეულების' : 'ათასეულების') + ' შეკრება'
              ) : 'დასრულებული'
            }
          </div>

          <div ref={additionDownloadRef} className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center select-none">
            <div className="flex flex-col items-end gap-2 pr-6 my-4">
              <div className="flex gap-4 pr-1 px-2.5 mb-1 h-8 items-end">
                {digits1.map((_, index) => {
                  const isCurrent = step > 0 && step <= maxLength && index === (maxLength - step);
                  const hasCarry = columnCarries[index + 1] > 0;
                  const showCarryBubble = !isCurrent && hasCarry && step >= (maxLength - index);

                  const d1 = digits1[index];
                  const d2 = digits2[index];
                  const carryIn = columnCarries[index + 1] || 0;
                  const colSum = columnSums[index];

                  return (
                    <div key={`carry-${index}`} className="w-12 h-6 flex items-center justify-center relative">
                      {isCurrent && (
                        <motion.div
                          initial={{ scale: 0.4, opacity: 0, y: 10 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          className="absolute bottom-1 bg-[#FFD54F] border-2 border-[#FFC107] text-slate-900 text-[10px] md:text-xs font-black rounded-xl px-2 py-1 shadow-lg whitespace-nowrap z-20 flex items-center justify-center gap-1 hover:scale-105 transition-transform"
                        >
                          {carryIn > 0 ? `1 + ${d1} + ${d2} = ${colSum}` : `${d1} + ${d2} = ${colSum}`}
                        </motion.div>
                      )}

                      {showCarryBubble && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="bg-amber-100 border border-amber-400 text-amber-700 text-[10px] font-black rounded-lg w-7 h-5 flex items-center justify-center"
                        >
                          +1
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className={`flex flex-col items-end gap-2 relative border-b-4 border-slate-800 pb-2`}>
                <span className="absolute left-[-50px] bottom-1 select-none text-5xl font-bold text-slate-300">+</span >
                <div className="flex gap-4 text-5xl font-black font-mono">
                  {digits1.map((d, index) => {
                    const isCurrent = step > 0 && step <= maxLength && index === (maxLength - step);
                    return (
                      <div 
                        key={`num1-${index}`}
                        className={`w-12 text-center py-1.5 rounded-lg transition-all duration-300 ${isCurrent ? 'bg-orange-50 text-orange-600 scale-110 ring-2 ring-orange-300 shadow-md' : 'text-slate-800'}`}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-4 text-5xl font-black font-mono">
                  {digits2.map((d, index) => {
                    const isCurrent = step > 0 && step <= maxLength && index === (maxLength - step);
                    return (
                      <div 
                        key={`num2-${index}`}
                        className={`w-12 text-center py-1.5 rounded-lg transition-all duration-300 ${isCurrent ? 'bg-orange-50 text-orange-600 scale-110 ring-2 ring-orange-300 shadow-md' : 'text-slate-800'}`}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-4 min-h-[64px] items-center pt-2 select-none">
                {(() => {
                  const showExtraLeft = step >= maxLength && columnCarries[0] > 0;
                  
                  return (
                    <div className="flex gap-4 text-5xl font-black font-mono text-emerald-600">
                      <div className="w-12 text-center text-emerald-600">
                        {showExtraLeft ? columnCarries[0] : ''}
                      </div>
                      {digits1.map((_, index) => {
                        const visibleStep = maxLength - index;
                        const isVisible = step >= visibleStep;
                        return (
                          <div key={`res-${index}`} className="w-12 text-center">
                            {isVisible ? resultDigits[index] : ''}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button 
              onClick={() => setStep(p => Math.max(0, p - 1))}
              disabled={step === 0}
              className="px-8 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-30 cursor-pointer"
            >
              უკან
            </button>
            <button 
              onClick={() => {
                if (step === maxLength + 1) generateNewProblem();
                else setStep(p => Math.min(maxLength + 1, p + 1));
              }}
              className="px-8 py-3 bg-[#FFD54F] hover:bg-[#FFCA28] text-slate-850 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              {step === maxLength + 1 ? 'ახალი' : 'შემდეგი'}
            </button>
          </div>

          <div className="flex justify-center mt-4">
            <button
              onClick={handleDownloadAdditionImage}
              className="px-6 py-3 bg-[#38B2AC]/10 hover:bg-[#38B2AC]/20 text-[#2C7A7B] border border-[#38B2AC]/30 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Download size={14} />
              მაგალითის JPG ჩამოტვირთვა 📥
            </button>
          </div>

          <div className="bg-[#2C7A7B] text-white p-5 rounded-2xl font-bold mt-6 shadow-md w-full max-w-lg leading-relaxed text-sm">
            {getExplanation()}
          </div>
        </div>

      </div>
    </div>
  );
}
