/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { toJpeg } from 'html-to-image';
import { motion } from 'motion/react';
import { RotateCcw, Download } from 'lucide-react';

interface ColumnSubtractionViewProps {
  isMobileView: boolean;
}

export default function ColumnSubtractionView({ isMobileView }: ColumnSubtractionViewProps) {
  const [num1, setNum1] = useState(523);
  const [num2, setNum2] = useState(286);
  const [step, setStep] = useState(0); 
  const [custom1, setCustom1] = useState('');
  const [custom2, setCustom2] = useState('');

  const subtractionDownloadRef = useRef<HTMLDivElement>(null);

  const handleDownloadSubtractionImage = () => {
    if (subtractionDownloadRef.current) {
      toJpeg(subtractionDownloadRef.current, {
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
        link.download = `kveshmicerit_gamokleba_${num1}_da_${num2}_biji_${step}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading subtraction image:', err);
      });
    }
  };

  useEffect(() => {
    setCustom1(num1.toString());
    setCustom2(num2.toString());
  }, []);

  const generateNewProblem = () => {
    const n1 = Math.floor(Math.random() * 899) + 100;
    const n2 = Math.floor(Math.random() * (n1 - 20)) + 10;
    setNum1(n1);
    setNum2(Math.max(1, n2));
    setCustom1(n1.toString());
    setCustom2(Math.max(1, n2).toString());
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
      if (n1 >= n2) {
        if (n1 < 10000 && n2 < 10000) {
          setNum1(n1);
          setNum2(n2);
          setStep(0);
        } else {
          alert("რიცხვები არ უნდა აღემატებოდეს 4 ნიშნას (9999)");
        }
      } else {
        alert("რიცხვი 1 უნდა იყოს მეტი ან ტოლი რიცხვ 2-ზე");
      }
    }
  };

  const maxLength = Math.min(4, Math.max(num1.toString().length, num2.toString().length, 1));
  const digits1 = useMemo(() => num1.toString().padStart(maxLength, '0').split('').map(Number), [num1, maxLength]);
  const digits2 = useMemo(() => num2.toString().padStart(maxLength, '0').split('').map(Number), [num2, maxLength]);

  const { adjustedValues, borrowsNeeded, resultDigits } = useMemo(() => {
    const adjusted = [...digits1];
    const borrows = new Array(maxLength).fill(false); 
    const resDigits = new Array(maxLength).fill(0);

    for (let i = maxLength - 1; i >= 0; i--) {
      let currentVal = adjusted[i];
      const subVal = digits2[i];

      if (currentVal < subVal) {
        if (i > 0) {
          borrows[i] = true;
          currentVal += 10;
          adjusted[i - 1] -= 1; 
        }
      }
      
      adjusted[i] = currentVal;
      resDigits[i] = currentVal - subVal;
    }
    
    return { adjustedValues: adjusted, borrowsNeeded: borrows, resultDigits: resDigits };
  }, [digits1, digits2, maxLength]);

  const subResult = num1 - num2;

  const getExplanation = () => {
    if (step === 0) {
      return `დავიწყოთ ${num1} - ${num2}-ის გამოკლება ქვეშმიწერით. რიცხვებს ვწერთ ერთმანეთის ქვეშ შესაბამისი თანრიგებით. გამოკლებას ყოველთვის ვიწყებთ ერთეულებიდან.`;
    }
    if (step <= maxLength) {
      const colIdx = maxLength - step;
      const d1 = digits1[colIdx];
      const d2 = digits2[colIdx];
      
      const wasBorrowedFrom = colIdx + 1 < maxLength && borrowsNeeded[colIdx + 1];
      const valueBeforeSubtract = wasBorrowedFrom ? d1 - 1 : d1;
      const needsBorrowNow = borrowsNeeded[colIdx];
      const finalValToSubtractFrom = needsBorrowNow ? valueBeforeSubtract + 10 : valueBeforeSubtract;
      const diff = resultDigits[colIdx];

      const getColName = (idx: number) => {
        const distFromRight = maxLength - 1 - idx;
        if (distFromRight === 0) return 'ერთეულების';
        if (distFromRight === 1) return 'ათეულების';
        if (distFromRight === 2) return 'ასეულების';
        if (distFromRight === 3) return 'ათასეულების';
        return 'თანრიგის';
      };

      const colName = getColName(colIdx);
      
      let t = '';
      if (wasBorrowedFrom) {
        t += `ახლა ${colName}: გვქონდა ${d1} ${colName.slice(0, -6)}, რადგან 1 ვასესხეთ, დაგვრჩა ${valueBeforeSubtract}. `;
      } else {
        t += `ვიწყებთ ${colName} სვეტიდან: `;
      }

      if (needsBorrowNow) {
        const borrowFromDigit = colIdx - 1 >= 0 ? digits1[colIdx - 1] : '?';
        t += `${valueBeforeSubtract}-ს არ აკლდება ${d2}. ამიტომ შემდეგი თანრიგიდან (${borrowFromDigit}-იდან) ვისესხოთ 1. ${colName.slice(0, -2)} ხდება ${finalValToSubtractFrom}. ახლა: ${finalValToSubtractFrom} - ${d2} = ${diff}. ვწერთ ${diff}-ს.`;
      } else {
        t += `გვაქვს ${valueBeforeSubtract} - ${d2} = ${diff}. სესხება არ გვჭირდება, ვწერთ ${diff}-ს ${colName} ქვეშ.`;
      }
      return t;
    }
    return `გამოკლება დასრულებულია! ${num1} - ${num2} = ${subResult}. სხვაობა წარმატებით მიღებულია! 🚀`;
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 font-sans">
      <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl w-full max-w-4xl text-left flex flex-col md:flex-row gap-8">
        
        <div className="flex flex-col gap-5 w-full md:w-80">
          <h2 className="text-xl font-black text-[#1D4044]">ქვეშმიწერით გამოკლება ➖</h2>
          <p className="text-xs text-slate-500 font-bold leading-relaxed">
            შეისწავლეთ და გაიაზრეთ სესხებისა და სხვაობის პრინციპი. ყოველი სესხება ვიზუალურად მონიშნულია ზედა თანრიგზე გამოკლებული უჯრით (-1).
          </p>

          <div className="flex flex-col gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-150">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">შენი მაგალითი</div>
            <div className="flex items-center gap-2">
              <input 
                type="number"
                placeholder="523"
                value={custom1}
                onChange={e => handleCustom1(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 text-center font-bold text-sm bg-white text-slate-800"
              />
              <span className="font-extrabold text-slate-400 text-lg">-</span>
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
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-605 font-extrabold text-xs py-3 rounded-xl border border-slate-150 cursor-pointer flex items-center justify-center gap-2"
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
                 maxLength - step === 2 ? 'ასეულების' : 'ათასეულების') + ' გამოკლება'
              ) : 'დასრულებული'
            }
          </div>

          <div ref={subtractionDownloadRef} className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center select-none">
            <div className="flex flex-col items-end gap-2 pr-6 my-4">
              <div className="flex gap-4 pr-1 px-2.5 mb-1 h-14 items-end">
                {digits1.map((d, index) => {
                  const hasBorrowedFromUs = index + 1 < maxLength && borrowsNeeded[index + 1];
                  const activeStep = maxLength - 1 - index;
                  const showBorrowBox = step >= activeStep && hasBorrowedFromUs;

                  let adjustedDisplay: number | null = null;
                  const myColStep = maxLength - index; 
                  const rightColStep = myColStep - 1; 

                  if (step >= myColStep) {
                    if (borrowsNeeded[index]) {
                      adjustedDisplay = adjustedValues[index];
                    } else if (index + 1 < maxLength && borrowsNeeded[index + 1]) {
                      adjustedDisplay = d - 1;
                    }
                  } else if (step === rightColStep) {
                    if (index + 1 < maxLength && borrowsNeeded[index + 1]) {
                      adjustedDisplay = d - 1;
                    }
                  }

                  return (
                    <div key={`borrow-dot-${index}`} className="w-12 h-14 flex flex-col items-center justify-end relative">
                      <div className="h-6 flex items-center justify-center">
                        {showBorrowBox ? (
                          <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-red-50 border border-red-300 text-red-600 text-[11px] font-black rounded-lg w-7 h-5 flex items-center justify-center shadow-sm"
                          >
                            -1
                          </motion.div>
                        ) : (
                          adjustedDisplay !== null && borrowsNeeded[index] && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="bg-red-50 border border-red-200 text-red-500 text-[11px] font-extrabold px-1 py-0.5 rounded-md shadow-sm"
                            >
                              {adjustedDisplay}
                            </motion.div>
                          )
                        )}
                      </div>

                      <div className="h-1" />

                      <div className="h-5 flex items-center justify-center">
                        {showBorrowBox && adjustedDisplay !== null && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-red-50 border border-red-200 text-red-500 text-[11px] font-bold px-1 rounded-md shadow-inner"
                          >
                            {adjustedDisplay}
                          </motion.div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`flex flex-col items-end gap-2 relative border-b-4 border-slate-800 pb-2`}>
                <span className="absolute left-[-55px] bottom-1 select-none text-5xl font-bold text-slate-300">-</span>
                <div className="flex gap-4 text-5xl font-black font-mono">
                  {digits1.map((d, index) => {
                    const isCurrent = step > 0 && step <= maxLength && index === (maxLength - step);
                    return (
                      <div 
                        key={`sub1-${index}`}
                        className={`w-12 text-center py-1.5 rounded-xl transition-all duration-300 ${isCurrent ? 'bg-orange-50 text-orange-600 scale-110 ring-2 ring-orange-300 shadow-md' : 'text-slate-800'}`}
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
                        key={`sub2-${index}`}
                        className={`w-12 text-center py-1.5 rounded-xl transition-all duration-300 ${isCurrent ? 'bg-orange-50 text-orange-600 scale-110 ring-2 ring-orange-300 shadow-md' : 'text-slate-800'}`}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-4 min-h-[64px] items-center pt-2 select-none">
                {digits1.map((_, index) => {
                  const subStep = maxLength - index;
                  const isVisible = step >= subStep;
                  const diff = resultDigits[index];

                  const power = Math.pow(10, maxLength - 1 - index);
                  const shouldShowDigit = isVisible && (subResult >= power || index === maxLength - 1);

                  return (
                    <div key={`res-sub-${index}`} className="w-12 text-center text-emerald-600 text-5xl font-black font-mono">
                      {shouldShowDigit ? diff : ''}
                    </div>
                  );
                })}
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
              className="px-8 py-3 bg-[#FFD54F] hover:bg-[#FFCA28] text-slate-800 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              {step === maxLength + 1 ? 'ახალი' : 'შემდეგი'}
            </button>
          </div>

          <div className="flex justify-center mt-4">
            <button
              onClick={handleDownloadSubtractionImage}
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
