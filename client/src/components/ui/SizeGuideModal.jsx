import React, { useState } from 'react';

const SizeGuideModal = ({ isOpen, onClose, defaultTab = 'shirt' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  if (!isOpen) return null;

  const shirtMeasurements = [
    { size: 'S', chest: '96cm', shoulder: '42cm', length: '68cm' },
    { size: 'M', chest: '100cm', shoulder: '44cm', length: '70cm' },
    { size: 'L', chest: '104cm', shoulder: '46cm', length: '72cm' },
    { size: 'XL', chest: '108cm', shoulder: '48cm', length: '74cm' },
  ];

  const trouserMeasurements = [
    { size: 'S', waist: '76cm', hip: '96cm', length: '100cm' },
    { size: 'M', waist: '80cm', hip: '100cm', length: '102cm' },
    { size: 'L', waist: '84cm', hip: '104cm', length: '104cm' },
    { size: 'XL', waist: '88cm', hip: '108cm', length: '106cm' },
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 md:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-background border border-outline/20 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-outline/10">
          <h2 className="text-xl font-headline tracking-wide uppercase">Size Guide</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-surface-variant rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-outline/10 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('shirt')}
            className={`flex-1 min-w-[120px] py-4 text-[10px] uppercase tracking-[0.2em] transition-all font-bold ${activeTab === 'shirt' ? 'bg-primary text-on-primary' : 'bg-surface hover:bg-surface-variant text-on-surface-variant'}`}
          >
            Shirt / Top
          </button>
          <button
            onClick={() => setActiveTab('trouser')}
            className={`flex-1 min-w-[120px] py-4 text-[10px] uppercase tracking-[0.2em] transition-all font-bold ${activeTab === 'trouser' ? 'bg-primary text-on-primary' : 'bg-surface hover:bg-surface-variant text-on-surface-variant'}`}
          >
            Trouser / Bottom
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <div className="mb-6">
            <h3 className="text-sm font-label uppercase tracking-widest text-outline mb-2">
              {activeTab === 'shirt' ? 'Official Shirt Measurements' : 'Official Trouser Measurements'}
            </h3>
            <p className="text-[10px] text-outline italic">
              *All measurements are in centimeters (cm).
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-outline/10 bg-surface-container-low">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-variant/30 font-label text-[10px] uppercase tracking-widest text-outline">
                  <th className="p-4 font-bold border-b border-outline/10">Size</th>
                  {activeTab === 'shirt' ? (
                    <>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Chest</th>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Shoulder</th>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Length</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Waist</th>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Hip</th>
                      <th className="p-4 font-bold border-b border-outline/10 text-center">Length</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/10">
                {(activeTab === 'shirt' ? shirtMeasurements : trouserMeasurements).map((item) => (
                  <tr key={item.size} className="hover:bg-primary/5 transition-colors group">
                    <td className="p-4 font-bold text-sm bg-surface-variant/10">{item.size}</td>
                    {activeTab === 'shirt' ? (
                      <>
                        <td className="p-4 text-sm font-body text-center">{item.chest}</td>
                        <td className="p-4 text-sm font-body text-center">{item.shoulder}</td>
                        <td className="p-4 text-sm font-body text-center">{item.length}</td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 text-sm font-body text-center">{item.waist}</td>
                        <td className="p-4 text-sm font-body text-center">{item.hip}</td>
                        <td className="p-4 text-sm font-body text-center">{item.length}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 p-4 bg-primary/5 rounded-xl border border-primary/10">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">info</span>
              How to measure
            </h4>
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              For best fit, measure yourself over your undergarments. Keep the tape measure taut but not tight. If you are between sizes, we recommend selecting the larger size for a more relaxed aesthetic.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-outline/10 bg-surface-container-low flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs uppercase tracking-widest hover:opacity-90 transition-opacity"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SizeGuideModal;
