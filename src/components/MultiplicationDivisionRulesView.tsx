/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, Fragment } from 'react';
import { toJpeg } from 'html-to-image';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Square, Circle } from 'lucide-react';

interface MultiplicationDivisionRulesViewProps {
  isMobileView: boolean;
}

export default function MultiplicationDivisionRulesView({ isMobileView }: MultiplicationDivisionRulesViewProps) {
  const [subTab, setSubTab] = useState<'multiply_table' | 'divide_table' | 'rules'>('multiply_table');
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 5, c: 5 });
  const [selectedDivisor, setSelectedDivisor] = useState<number>(4);
  const [selectedMultiplier, setSelectedMultiplier] = useState<number>(3);
  const [visualMode, setVisualMode] = useState<'multiply' | 'divide1' | 'divide2'>('multiply');

  const [inputRow, setInputRow] = useState<string>('5');
  const [inputCol, setInputCol] = useState<string>('5');

  const multiplyTableRef = useRef<HTMLDivElement>(null);
  const divideTableRef = useRef<HTMLDivElement>(null);

  const handleDownloadMultiplyTable = () => {
    if (multiplyTableRef.current) {
      toJpeg(multiplyTableRef.current, {
        backgroundColor: '#ffffff',
        filter: (node: any) => {
          if (node.tagName === 'BUTTON' || (node.classList && (node.classList.contains('no-download') || node.classList.contains('download-btn')))) {
            return false;
          }
          return true;
        },
        style: {
          borderRadius: '24px',
          padding: '24px',
          width: '550px',
          margin: '0 auto',
        },
        width: 550,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `gamravlebis_tabula_${selectedCell.r}x${selectedCell.c}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading multiply table image:', err);
      });
    }
  };

  const handleDownloadDivideTable = () => {
    if (divideTableRef.current) {
      toJpeg(divideTableRef.current, {
        backgroundColor: '#ffffff',
        filter: (node: any) => {
          if (node.tagName === 'BUTTON' || (node.classList && (node.classList.contains('no-download') || node.classList.contains('download-btn')))) {
            return false;
          }
          return true;
        },
        style: {
          borderRadius: '24px',
          padding: '24px',
          width: '800px',
          margin: '0 auto',
        },
        width: 800,
        quality: 0.98,
        pixelRatio: 3,
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `gaqofis_kavshiri_${selectedDivisor}x${selectedMultiplier}.jpg`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Error downloading divide table image:', err);
      });
    }
  };

  useEffect(() => {
    setInputRow(selectedCell.r.toString());
    setInputCol(selectedCell.c.toString());
  }, [selectedCell]);

  const handleInputRowChange = (val: string) => {
    setInputRow(val);
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 10) {
      setSelectedCell(prev => ({ ...prev, r: parsed }));
    }
  };

  const handleInputColChange = (val: string) => {
    setInputCol(val);
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 10) {
      setSelectedCell(prev => ({ ...prev, c: parsed }));
    }
  };

  const getCardColor = (idx: number) => {
    const list = [
      'bg-teal-50 border-teal-250 text-teal-900',
      'bg-blue-50 border-blue-255 text-blue-900',
      'bg-indigo-50 border-indigo-255 text-indigo-900',
      'bg-[#FAF5FF] border-purple-250 text-purple-900',
      'bg-amber-50 border-amber-250 text-amber-900',
    ];
    return list[idx % list.length];
  };

  return (
    <div className="w-full flex flex-col gap-6 font-sans">
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full max-w-2xl mx-auto justify-between border border-slate-200">
        <button
          onClick={() => setSubTab('multiply_table')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            subTab === 'multiply_table' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-650 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ✖️ გამრავლების ტაბულა
        </button>
        <button
          onClick={() => setSubTab('divide_table')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            subTab === 'divide_table' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-650 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          ➗ გაყოფის კავშირი
        </button>
        <button
          onClick={() => setSubTab('rules')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer text-center whitespace-nowrap ${
            subTab === 'rules' ? 'bg-white text-[#2C7A7B] shadow-md font-black' : 'text-slate-655 hover:text-slate-900 hover:bg-white/40'
          }`}
        >
          💡 ძირითადი წესები
        </button>
      </div>

      <AnimatePresence mode="wait">
        {subTab === 'multiply_table' && (
          <motion.div
            key="multiply-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl w-full flex flex-col items-center gap-6"
          >
            <div className="text-center max-w-xl text-center">
              <h3 className="text-xl font-black text-slate-800 text-center">გამრავლების ინტერაქტიული ტაბულა ✖️</h3>
              <p className="text-xs text-slate-505 font-bold mt-1 leading-relaxed text-center">
                დაადეთ კურსორი ან აირჩიეთ ნებისმიერი უჯრა გამრავლების შედეგისა და თანამამრავლების კავშირის სანახავად.
              </p>
            </div>

            <div className="w-full max-w-2xl bg-[#E6FFFA] border border-teal-100 p-4 px-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 shadow-sm divide-y sm:divide-y-0 sm:divide-x divide-teal-200/50 text-left">
              <div className="flex flex-col items-center sm:items-start flex-1 w-full text-left">
                <span className="text-[10px] font-black text-teal-800 uppercase tracking-widest mb-0.5">გამოსახულება</span>
                <span className="text-xl md:text-2xl font-black text-[#1D4044] tracking-tight font-mono">
                  {selectedCell.r} × {selectedCell.c} = {selectedCell.r * selectedCell.c}
                </span>
              </div>
              <div className="flex flex-col items-center sm:items-start flex-[1.5] w-full pt-3 sm:pt-0 sm:pl-6 text-left">
                <span className="text-[10px] font-black text-teal-800 uppercase tracking-widest mb-0.5">შესაკრებები</span>
                <span className="text-base md:text-lg font-black text-[#2C7A7B] leading-relaxed break-all font-mono">
                  {Array(selectedCell.c).fill(selectedCell.r).join(' + ')}
                </span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full">
              <div className="flex flex-col gap-4 w-full lg:w-80 shrink-0 text-left">
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150 flex flex-col gap-4">
                  <h4 className="text-xs font-black text-[#1D4044] uppercase tracking-wider">მამრავლების ჩაწერა</h4>
                  <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                    ჩაწერეთ ნებისმიერი რიცხვები 1-დან 10-მდე და იგივე ბადეზე ავტომატურად მოინიშნება პასუხი, ჰორიზონტალური და ვერტიკალური ხაზები.
                  </p>
                  
                  <div className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm justify-between">
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="text-[9px] font-black text-slate-400">R: სტრიქონი</span>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={inputRow}
                        onChange={(e) => handleInputRowChange(e.target.value)}
                        className="w-14 p-1.5 rounded-lg border border-slate-200 text-center font-black text-base text-teal-600 focus:outline-[#38B2AC] bg-slate-50/50"
                      />
                    </div>
                    <span className="font-extrabold text-[#38B2AC] text-lg self-end mb-2">×</span>
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="text-[9px] font-black text-slate-400">C: სვეტი</span>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={inputCol}
                        onChange={(e) => handleInputColChange(e.target.value)}
                        className="w-14 p-1.5 rounded-lg border border-slate-200 text-center font-black text-base text-teal-600 focus:outline-[#38B2AC] bg-slate-50/50"
                      />
                    </div>
                    <span className="font-extrabold text-[#38B2AC] text-lg self-end mb-2">=</span>
                    <div className="flex flex-col items-center gap-1 min-w-[50px] text-center">
                      <span className="text-[9px] font-black text-slate-400">პასუხი</span>
                      <div className="w-full text-center font-black text-base text-slate-800 bg-[#FFD54F] py-1.5 rounded-lg border border-amber-300">
                        {selectedCell.r * selectedCell.c}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-2.5 w-full">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="text-[11px] font-black text-[#1D4044] uppercase tracking-wider">გამრავლების ბადე (1-10)</span>
                  <span className="text-[11px] md:text-xs font-bold text-amber-600 flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                    💡 დააკლიკეთ ბადეზე რიცხვს
                  </span>
                </div>
                <div ref={multiplyTableRef} className="overflow-x-auto w-full max-w-2xl bg-white p-4 md:p-6 rounded-3xl border border-slate-150">
                  <div className="grid grid-cols-11 gap-1 min-w-[340px]">
                    <div className="aspect-square flex items-center justify-center font-black text-xs text-slate-400 bg-slate-100 rounded-lg">
                      ×
                    </div>
                    {Array.from({ length: 10 }).map((_, c) => {
                      const colNum = c + 1;
                      const isActive = colNum === selectedCell.c || colNum === (hoveredCell?.c);
                      return (
                        <div
                          key={`hcol-${colNum}`}
                          className={`aspect-square flex items-center justify-center font-extrabold text-[11px] md:text-sm rounded-lg transition-all ${
                            isActive ? 'bg-[#38B2AC] text-white font-black scale-105 shadow-sm' : 'bg-slate-200 text-slate-750'
                          }`}
                        >
                          {colNum}
                        </div>
                      );
                    })}

                    {Array.from({ length: 10 }).map((_, r) => {
                      const rowNum = r + 1;
                      const isRowActive = rowNum === selectedCell.r || rowNum === (hoveredCell?.r);
                      return (
                        <Fragment key={`rowfr-${rowNum}`}>
                          <div
                            className={`aspect-square flex items-center justify-center font-extrabold text-[11px] md:text-sm rounded-lg transition-all ${
                              isRowActive ? 'bg-[#38B2AC] text-white font-black scale-105 shadow-sm' : 'bg-slate-200 text-slate-755'
                            }`}
                          >
                            {rowNum}
                          </div>

                          {Array.from({ length: 10 }).map((_, c) => {
                            const colNum = c + 1;
                            const isCellSelected = rowNum === selectedCell.r && colNum === selectedCell.c;
                            const isCellHovered = rowNum === hoveredCell?.r && colNum === hoveredCell?.c;
                            const isTrace = rowNum === selectedCell.r || colNum === selectedCell.c || rowNum === hoveredCell?.r || colNum === hoveredCell?.c;

                            return (
                              <button
                                key={`cell-${rowNum}-${colNum}`}
                                onMouseEnter={() => setHoveredCell({ r: rowNum, c: colNum })}
                                onMouseLeave={() => setHoveredCell(null)}
                                onClick={() => setSelectedCell({ r: rowNum, c: colNum })}
                                className={`aspect-square flex items-center justify-center rounded-lg font-bold text-[10px] md:text-xs border-2 transition-all cursor-pointer ${
                                  isCellSelected 
                                    ? 'bg-amber-400 text-slate-900 border-amber-500 font-extrabold scale-110 shadow-md z-10' 
                                    : isCellHovered
                                    ? 'bg-[#E6FFFA] text-teal-950 border-[#38B2AC]'
                                    : isTrace
                                    ? 'bg-[#E6FFFA]/50 border-teal-150/40 text-teal-800'
                                    : 'bg-white border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {rowNum * colNum}
                              </button>
                            );
                          })}
                        </Fragment>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-center mt-3">
                  <button
                    onClick={handleDownloadMultiplyTable}
                    className="px-6 py-3 bg-[#38B2AC]/10 hover:bg-[#38B2AC]/20 text-[#2C7A7B] border border-[#38B2AC]/30 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Download size={14} />
                    ტაბულის JPG ჩამოტვირთვა 📥
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {subTab === 'divide_table' && (
          <motion.div
            key="divide-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-150 shadow-xl w-full flex flex-col items-center gap-6"
          >
            <div className="text-center max-w-xl text-center">
              <h3 className="text-xl font-black text-slate-800 mt-2 block text-center">გაყოფის კავშირი გამრავლებასთან ➗</h3>
              <p className="text-xs text-slate-500 font-bold mt-1 leading-relaxed text-center block">
                ნებისმიერი გამრავლების მაგალითიდან შეგვიძლია მივიღოთ ორი გაყოფის მაგალითი. აირჩიეთ ძირითადი რიცხვი და დააწკაპუნეთ რომელიმე მაგალითს მისი ინტერაქტიული მოდელის სანახავად.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-center py-2 border-b border-slate-100 w-full max-w-2xl">
              {Array.from({ length: 9 }).map((_, d) => {
                const num = d + 2;
                return (
                  <button
                    key={`div-sel-${num}`}
                    onClick={() => {
                      setSelectedDivisor(num);
                    }}
                    className={`px-4 py-2.5 rounded-xl font-black text-xs md:text-sm cursor-pointer transition-all ${
                      selectedDivisor === num 
                        ? 'bg-[#38B2AC] text-white shadow-md scale-105'
                        : 'bg-slate-100 text-slate-705 hover:bg-slate-200 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            <div className="w-full">
              <h4 className="text-center text-xs font-black text-[#1D4044] mb-3.5 uppercase tracking-wider text-center">
                აირჩიეთ ერთი-ერთი მაგალითი:
              </h4>
              <div className="w-full max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[2, 3, 4, 5].map((multiplier) => {
                  const product = selectedDivisor * multiplier;
                  const isCurrent = selectedMultiplier === multiplier;

                  return (
                    <button
                      key={`div-fact-new-${multiplier}`}
                      onClick={() => setSelectedMultiplier(multiplier)}
                      className={`text-left p-4 rounded-2xl border-2 transition-all shadow-sm flex flex-col gap-2 relative cursor-pointer text-left ${
                        isCurrent 
                          ? 'bg-[#E6FFFA] border-[#38B2AC] ring-2 ring-teal-200 scale-[1.03] z-10' 
                          : 'bg-slate-50 border-slate-150 hover:border-slate-300'
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#38B2AC] text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow select-none">
                          არჩეულია
                        </div>
                      )}
                      
                      <div className="text-xs font-bold text-slate-400 border-b border-dashed border-slate-250 pb-1.5 flex justify-between items-center w-full">
                        <span>მაგალითი {multiplier - 1}</span>
                        <span className={`font-black ${isCurrent ? 'text-teal-700' : 'text-slate-600'}`}>
                          {selectedDivisor} × {multiplier} = {product}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5 font-mono text-xs font-black text-slate-700 w-full text-left">
                        <div className="flex justify-between bg-white px-2.5 py-1.5 rounded-xl border border-slate-100 shadow-xs">
                          <span>{product} : {selectedDivisor} =</span>
                          <span className="text-[#38B2AC]">{multiplier}</span>
                        </div>
                        <div className="flex justify-between bg-white px-2.5 py-1.5 rounded-xl border border-slate-150 shadow-xs">
                          <span>{product} : {multiplier} =</span>
                          <span className="text-orange-500">{selectedDivisor}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div ref={divideTableRef} className="w-full max-w-4xl bg-slate-50 border border-slate-150 rounded-[28px] p-5 md:p-7 flex flex-col gap-6 mt-2 text-center items-center justify-center">
              <div className="text-center">
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-amber-250 block mx-auto w-fit">
                  კავშირის ვიზუალური მოდელი: {selectedDivisor} × {selectedMultiplier} = {selectedDivisor * selectedMultiplier}
                </span>
                <p className="text-xs text-slate-500 font-bold mt-2 text-center block">
                  ნახეთ, თუ როგორ უკავშირდება ერთმანეთს გამრავლება და გაყოფა სამკუთხედით და ვაშლების ჯგუფებით.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full">
                <div className="md:col-span-5 flex flex-col items-center bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs w-full">
                  <h5 className="text-xs font-black text-[#1D4044] mb-4 uppercase tracking-wider text-center">
                    კავშირის სამკუთხედი
                  </h5>
                  
                  <div className="relative w-64 h-56 flex flex-col items-center justify-between py-2 mx-auto">
                    <div className="z-10 flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-amber-400 text-slate-900 border-4 border-amber-300 shadow-md flex items-center justify-center font-black text-2xl font-mono">
                        {selectedDivisor * selectedMultiplier}
                      </div>
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-700 mt-1">ნამრავლი</span>
                    </div>

                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 256 224">
                      <line x1="128" y1="44" x2="52" y2="164" stroke="#D1D5DB" strokeWidth="2.5" strokeDasharray="4 4" />
                      <line x1="128" y1="44" x2="204" y2="164" stroke="#D1D5DB" strokeWidth="2.5" strokeDasharray="4 4" />
                      <line x1="52" y1="164" x2="204" y2="164" stroke="#D1D5DB" strokeWidth="2.5" strokeDasharray="4 4" />
                    </svg>

                    <div className="absolute top-20 left-6 text-[11px] font-black text-teal-650 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-150 shadow-xs">
                      : {selectedDivisor}
                    </div>
                    <div className="absolute top-20 right-6 text-[11px] font-black text-blue-650 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-150 shadow-xs">
                      : {selectedMultiplier}
                    </div>
                    <div className="absolute bottom-18 left-1/2 -translate-x-1/2 text-xs font-black text-slate-650 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shadow-xs">
                      ×
                    </div>

                    <div className="w-full flex justify-between px-2">
                      <div className="z-10 flex flex-col items-center">
                        <div className="w-13 h-13 rounded-full bg-teal-500 text-white border-4 border-teal-400 shadow-sm flex items-center justify-center font-black text-lg font-mono">
                          {selectedDivisor}
                        </div>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-teal-700 mt-1">მამრავლი 1</span>
                      </div>

                      <div className="z-10 flex flex-col items-center">
                        <div className="w-13 h-13 rounded-full bg-blue-500 text-white border-4 border-blue-400 shadow-sm flex items-center justify-center font-black text-lg font-mono">
                          {selectedMultiplier}
                        </div>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-blue-700 mt-1">მამრავლი 2</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col gap-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-xs h-full justify-between w-full text-left">
                  <div className="flex flex-col gap-2">
                    <h5 className="text-xs font-black text-[#1D4044] uppercase tracking-wider text-left">
                      ვიზუალური მოდელი ვაშლებით
                    </h5>
                    
                    <div className="flex bg-slate-100 p-1 rounded-xl w-full justify-between border border-slate-200 text-[10px] md:text-sm">
                      <button
                        onClick={() => setVisualMode('multiply')}
                        className={`flex-1 py-1.5 px-1.5 rounded-lg font-black text-center cursor-pointer whitespace-nowrap transition-all ${
                          visualMode === 'multiply' ? 'bg-white text-[#2C7A7B] shadow' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        ✖️ გამრავლება
                      </button>
                      <button
                        onClick={() => setVisualMode('divide1')}
                        className={`flex-1 py-1.5 px-1.5 rounded-lg font-black text-center cursor-pointer whitespace-nowrap transition-all ${
                          visualMode === 'divide1' ? 'bg-white text-[#2C7A7B] shadow' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        ➗ გაყოფა 1
                      </button>
                      <button
                        onClick={() => setVisualMode('divide2')}
                        className={`flex-1 py-1.5 px-1.5 rounded-lg font-black text-center cursor-pointer whitespace-nowrap transition-all ${
                          visualMode === 'divide2' ? 'bg-white text-[#2C7A7B] shadow' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        ➗ გაყოფა 2
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 items-center justify-center p-3.5 bg-slate-50/50 rounded-xl min-h-[140px] border border-slate-100">
                    {Array.from({ length: visualMode === 'divide1' ? selectedDivisor : selectedMultiplier }).map((_, gIdx) => {
                      const currentItemsCount = visualMode === 'divide1' ? selectedMultiplier : selectedDivisor;
                      return (
                        <div 
                          key={`group-${gIdx}`}
                          className={`p-2.5 rounded-2xl border-2 transition-all duration-300 flex flex-wrap gap-1.5 items-center justify-center ${
                            visualMode === 'multiply' 
                              ? 'border-amber-300/60 bg-amber-50/40 scale-100' 
                              : visualMode === 'divide1' 
                              ? 'border-teal-300 bg-teal-50/20'
                              : 'border-blue-300 bg-blue-50/20'
                          }`}
                        >
                          {Array.from({ length: currentItemsCount }).map((_, iIdx) => {
                            const itemNum = gIdx * currentItemsCount + iIdx + 1;
                            return (
                              <div
                                key={`item-${gIdx}-${iIdx}`}
                                className="w-10 h-10 rounded-full flex flex-col items-center justify-center font-black text-[10px] bg-white border border-slate-200 shadow-xs transition-all duration-300 hover:scale-115 relative group"
                              >
                                <span className="text-sm">🍎</span>
                                <span className="text-[8px] text-slate-400 absolute bottom-0 font-mono">{itemNum}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>

                  <div className={`p-4 rounded-xl border transition-all ${
                    visualMode === 'multiply' 
                      ? 'bg-amber-50/70 border-amber-200 text-amber-95-5' 
                      : visualMode === 'divide1' 
                      ? 'bg-teal-50/70 border-teal-200 text-teal-95-5'
                      : 'bg-blue-50/70 border-blue-200 text-blue-95-5'
                  }`}>
                    <p className="text-xs font-bold leading-relaxed text-left font-sans">
                      {visualMode === 'multiply' && (
                        <>
                          <span className="font-black">გამრავლების წესი:</span> გვაქვს <span className="font-mono font-black text-xs text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">{selectedMultiplier}</span> ჯგუფი, თითოეულში <span className="font-mono font-black text-xs text-teal-600 bg-teal-100 px-1.5 py-0.5 rounded">{selectedDivisor}</span> ვაშლით. სულ: <span className="font-mono font-black text-xs text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">{selectedDivisor} × {selectedMultiplier} = {selectedDivisor * selectedMultiplier}</span> ვაშლი.
                        </>
                      )}
                      {visualMode === 'divide1' && (
                        <>
                          <span className="font-black">გაყოფა 1 (ტოლ ჯგუფებად დაყოფა):</span> მთლიანი <span className="font-mono font-black text-xs text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">{selectedDivisor * selectedMultiplier}</span> ვაშლი დავყოთ <span className="font-mono font-black text-xs text-teal-600 bg-teal-100 px-1.5 py-0.5 rounded">{selectedDivisor}</span> ჯგუფად. თითოეულ ჯგუფში მივიღებთ <span className="font-mono font-black text-xs text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">{selectedMultiplier}</span> ვაშლს. ანუ: <span className="font-mono font-black text-xs text-[#1D4044]">{selectedDivisor * selectedMultiplier} : {selectedDivisor} = {selectedMultiplier}</span>.
                        </>
                      )}
                      {visualMode === 'divide2' && (
                        <>
                          <span className="font-black">გაყოფა 2 (ტოლ ჯგუფებად დაყოფა):</span> მთლიანი <span className="font-mono font-black text-xs text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">{selectedDivisor * selectedMultiplier}</span> ვაშლი დავყოთ <span className="font-mono font-black text-xs text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">{selectedMultiplier}</span> ჯგუფად. თითოეულ ჯგუფში მივიღებთ <span className="font-mono font-black text-xs text-teal-600 bg-teal-100 px-1.5 py-0.5 rounded">{selectedDivisor}</span> ვაშლს. ანუ: <span className="font-mono font-black text-xs text-[#1D4044]">{selectedDivisor * selectedMultiplier} : {selectedMultiplier} = {selectedDivisor}</span>.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-3">
              <button
                onClick={handleDownloadDivideTable}
                className="px-6 py-3 bg-[#38B2AC]/10 hover:bg-[#38B2AC]/20 text-[#2C7A7B] border border-[#38B2AC]/30 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Download size={14} />
                კავშირის მოდელის JPG ჩამოტვირთვა 📥
              </button>
            </div>
          </motion.div>
        )}

        {subTab === 'rules' && (
          <motion.div
            key="rules-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="w-full max-w-4xl flex flex-col gap-4 text-left"
          >
            {[
              {
                title: 'გადანაცვლებადობის კანონი (კომუტაციურობა)',
                formula: 'a × b = b × a',
                desc: 'თანამამრავლთა ადგილების შეცვლით ნამრავლი არ იცვლება. მაგალითად: 3 × 5 = 15 და ამავდროულად 5 × 3 = 15.',
              },
              {
                title: 'ნულზე გამრავლება და გაყოფა',
                formula: 'a × 0 = 0  |  0 : a = 0 (a ≠ 0)',
                desc: 'ნებისმიერი რიცხვის ნულზე გამრავლებისას მიიღება 0. ნულზე გაყოფა კი მათემატიკაში დაუშვებელია და არ შეიძლება!',
              },
              {
                title: 'ერთზე გამრავლება და გაყოფა',
                formula: 'a × 1 = a  |  a : 1 = a  |  a : a = 1',
                desc: 'რიცხვის 1-ზე გამრავლებით ან გაყოფით მიიღება იგივე რიცხვი. რიცხვის თავის თავზე გაყოფით მიიღება 1.',
              },
              {
                title: 'ჯგუფებადობის კანონი (ასოციაციურობა)',
                formula: '(a × b) × c = a × (b × c)',
                desc: 'სამი რიცხვის გამრავლებისას, შეგვიძლია ჯერ ნებისმიერი ორი გავამრავლოთ და შემდეგ მიღებული შედეგი მესამეზე.',
              },
              {
                title: 'განაწილებადობის კანონი შესაკრებთა მიმართ (დისტრიბუციულობა)',
                formula: '(a + b) × c = a × c + b × c',
                desc: 'რიცხვთა ჯამის გამოსამრავლებლად სხვა რიცხვზე, შეგვიძლია თითოეული შესაკრები ცალ-ცალკე გავამრავლოთ და შედეგები შევკრიბოთ.',
              }
            ].map((rule, idx) => (
              <div
                key={`rule-${idx}`}
                className={`p-6 rounded-3xl border shadow-sm flex flex-col gap-3 text-left transition-all ${getCardColor(idx)}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
                  <h4 className="font-extrabold text-base sm:text-lg">{rule.title}</h4>
                  <div className="bg-white/80 border border-black/5 px-4 py-1.5 rounded-full text-sm font-black italic tracking-wide shrink-0 font-mono w-fit">
                    {rule.formula}
                   </div>
                </div>
                <p className="text-xs leading-relaxed font-semibold opacity-90 inline-block">
                  {rule.desc}
                </p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
