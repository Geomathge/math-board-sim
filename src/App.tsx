/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Grid, 
  Sparkles, 
  Layers, 
  BookOpen, 
  Info, 
  CheckCircle2, 
  X,
  Smartphone,
  Monitor
} from 'lucide-react';

import ColumnAdditionView from './components/ColumnAdditionView';
import ColumnSubtractionView from './components/ColumnSubtractionView';
import ColumnDivisionView from './components/ColumnDivisionView';
import AreaModelWorkspace from './components/AreaModelWorkspace';
import CalculationMethodsView from './components/CalculationMethodsView';
import MultiplesDivisorsVisuals from './components/MultiplesDivisorsVisuals';
import MultiplicationDivisionRulesView from './components/MultiplicationDivisionRulesView';

type TabType = 'column' | 'area' | 'methods' | 'multiples' | 'rules';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('column');
  const [columnSubTab, setColumnSubTab] = useState<'addition' | 'subtraction' | 'division'>('addition');
  const [isMobileView, setIsMobileView] = useState<boolean>(false);
  const [showIntroduction, setShowIntroduction] = useState<boolean>(true);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 flex flex-col antialiased selection:bg-teal-200 selection:text-teal-900">
      
      {/* Upper Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 px-4 md:px-8 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo and App Title */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#38B2AC] to-[#319795] flex items-center justify-center text-white shadow-md shadow-teal-500/10">
              <Calculator size={26} className="animate-pulse" />
            </div>
            <div className="text-left">
              <h1 className="text-lg md:text-xl font-black text-slate-850 tracking-tight leading-tight">
                მათემატიკის ელექტრონული დაფა
              </h1>
              <p className="text-[10px] md:text-xs font-bold text-[#2C7A7B] tracking-wide">
                ინტერაქტიული სასწავლო სივრცე / კლასგარეშე დამხმარე
              </p>
            </div>
          </div>

          {/* Mode Switchers: Desktop vs Mobile Simulation Mode */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setIsMobileView(false)}
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer ${
                !isMobileView ? 'bg-white text-[#2C7A7B] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="დესკტოპის რეჟიმის ვიზუალი"
            >
              <Monitor size={14} />
              <span className="hidden sm:inline">სრული ეკრანი</span>
            </button>
            <button
              onClick={() => setIsMobileView(true)}
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer ${
                isMobileView ? 'bg-white text-[#2C7A7B] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="მობილური რეჟიმის ვიზუალი"
            >
              <Smartphone size={14} />
              <span className="hidden sm:inline">მობილური</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-8 flex-1 flex flex-col gap-6">

        {/* Introduction Panel */}
        <AnimatePresence>
          {showIntroduction && (
            <motion.div
              initial={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
              transition={{ duration: 0.3 }}
              className="bg-gradient-to-r from-teal-50 to-teal-100/50 p-5 md:p-6 rounded-[28px] border border-teal-150 shadow-xs relative flex flex-col sm:flex-row gap-4 items-start text-left"
            >
              <button
                onClick={() => setShowIntroduction(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-teal-100 rounded-full transition-colors cursor-pointer text-teal-700"
              >
                <X size={16} />
              </button>
              <div className="p-3 bg-[#38B2AC]/10 rounded-2xl text-[#2C7A7B] shrink-0">
                <Info size={24} />
              </div>
              <div className="flex-1 flex flex-col gap-2 max-w-4xl text-left">
                <h2 className="text-base font-black text-[#1D3244] text-left">
                  კეთილი იყოს თქვენი მობრძანება ელექტრონულ დაფაზე! 🌟
                </h2>
                <p className="text-xs md:text-sm text-slate-555 font-bold leading-relaxed text-left">
                  ეს ციფრული ინსტრუმენტი დაგეხმარებათ მათემატიკური მოქმედებების სიღრმისეულ გააზრებაში. 
                  მოდელები საშუალებას გაძლევთ ნაბიჯ-ნაბიჯ შეასრულოთ ქვეშმიწერით შეკრება და გამოკლება, დააკვირდეთ გაყოფასა და გამრავლებას, 
                  მართოთ ფართობის სიმულატორი, შეისწავლოთ ჯერადების სიები და ჩამოტვირთოთ ნებისმიერი შედეგი მაღალი ხარისხის სურათად ქვეშმიწერის დასამახსოვრებლად.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Navigation Tabs */}
        <nav className="flex bg-white p-2 rounded-2xl border border-slate-200 shadow-sm w-full gap-1.5 overflow-x-auto select-none">
          {[
            { id: 'column', label: '🧮 ქვეშმიწერით მოქმედებები', desc: 'შეკრება, გამოკლება, გაყოფა' },
            { id: 'area', label: '🟩 ფართობის მოდელი', desc: 'უნივერსალური თვალსაჩინოება' },
            { id: 'methods', label: '⚡ გამოთვლის ხერხები', desc: 'გამრავლების მარტივი მეთოდები' },
            { id: 'multiples', label: '✖️ ჯერადები და გამყოფები', desc: 'ნაშთები, სქემები, ჯაჭვები' },
            { id: 'rules', label: '💡 წესები და ტაბულა', desc: 'გამრავლების ბადე, თავსატეხები' }
          ].map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabType);
                }}
                className={`flex-1 py-3 px-4 rounded-xl text-left transition-all cursor-pointer shrink-0 min-w-[200px] flex items-start gap-3 border-2 ${
                  isSelected 
                    ? 'bg-gradient-to-tr from-[#38B2AC]/5 to-[#38B2AC]/10 border-[#38B2AC] shadow-xs' 
                    : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-100'
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                  isSelected ? 'bg-[#38B2AC] text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {tab.id === 'column' ? <Calculator size={15} /> :
                   tab.id === 'area' ? <Grid size={15} /> :
                   tab.id === 'methods' ? <Sparkles size={15} /> :
                   tab.id === 'multiples' ? <Layers size={15} /> :
                   <BookOpen size={15} />}
                </div>
                <div className="flex flex-col text-left">
                  <span className={`text-xs font-black tracking-tight ${
                    isSelected ? 'text-[#1D4044]' : 'text-slate-750'
                  }`}>
                    {tab.label}
                  </span>
                  <span className={`text-[10px] ${
                    isSelected ? 'text-[#2C7A7B] font-bold' : 'text-slate-400 font-semibold'
                  }`}>
                    {tab.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Tab Content Rendering area */}
        <div className="flex-1 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="w-full flex"
            >
              
              {/* Columns Tab with secondary nested sub-tabs */}
              {activeTab === 'column' && (
                <div className="w-full flex flex-col gap-6">
                  <div className="flex bg-[#E2E8F0]/30 p-1 rounded-2xl w-full max-w-sm mx-auto justify-between border border-slate-205">
                    {[
                      { id: 'addition', label: '➕ შეკრება' },
                      { id: 'subtraction', label: '➖ გამოკლება' },
                      { id: 'division', label: '➗ გაყოფა' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setColumnSubTab(st.id as any)}
                        className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs md:text-sm transition-all cursor-pointer text-center ${
                          columnSubTab === st.id 
                            ? 'bg-white text-[#2C7A7B] shadow-md font-black' 
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <div className="w-full">
                    {columnSubTab === 'addition' && <ColumnAdditionView isMobileView={isMobileView} />}
                    {columnSubTab === 'subtraction' && <ColumnSubtractionView isMobileView={isMobileView} />}
                    {columnSubTab === 'division' && <ColumnDivisionView isMobileView={isMobileView} />}
                  </div>
                </div>
              )}

              {/* Area Model Tab */}
              {activeTab === 'area' && (
                <div className="w-full">
                  <AreaModelWorkspace isMobileView={isMobileView} />
                </div>
              )}

              {/* Easy Calculation Tricks Tab */}
              {activeTab === 'methods' && (
                <div className="w-full">
                  <CalculationMethodsView isMobileView={isMobileView} />
                </div>
              )}

              {/* Multiples and Divisors Tab */}
              {activeTab === 'multiples' && (
                <div className="w-full">
                  <MultiplesDivisorsVisuals isMobileView={isMobileView} />
                </div>
              )}

              {/* Rules and Table Tab */}
              {activeTab === 'rules' && (
                <div className="w-full">
                  <MultiplicationDivisionRulesView isMobileView={isMobileView} />
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Elegant Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 px-4 md:px-8 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-1.5 font-bold">
            <span className="text-teal-600 font-extrabold">მათემატიკის ელექტრონული დაფა</span>
            <span>© 2026. ყველა უფლება დაცულია.</span>
          </div>
          <p className="text-[11px] font-bold text-slate-400">
            შესანიშნავი სასწავლო დამხმარე პლატფორმა დამოუკიდებელი მეცადინეობისა და გაკვეთილებზე საჩვენებლად.
          </p>
        </div>
      </footer>
    </div>
  );
}
