import React, { useState, useEffect } from 'react';
import { motion, LayoutGroup } from 'motion/react';
import { X, Equal, Info, LayoutGrid, Undo2 } from 'lucide-react';

function decimalToFraction(decimal: number): [number, number] {
  if (Number.isInteger(decimal)) return [decimal, 1];
  const len = decimal.toString().split('.')[1]?.length || 0;
  let denominator = Math.pow(10, len);
  let numerator = decimal * denominator;
  const divisor = gcd(numerator, denominator);
  return [Math.floor(numerator / divisor), Math.floor(denominator / divisor)];
}

function gcd(a: number, b: number): number {
  if (b < 0.0000001) return a;
  return gcd(b, Math.floor(a % b));
}

export default function App() {
  const [n1, setN1] = useState<number | ''>(1);
  const [d1, setD1] = useState<number | ''>(2);
  const [n2, setN2] = useState<number | ''>(3);
  const [d2, setD2] = useState<number | ''>(1);

  const [dec1, setDec1] = useState<string>('0.5');
  const [dec2, setDec2] = useState<string>('3');

  const [isRecomposed, setIsRecomposed] = useState(false);

  // Sync decimal to fraction
  const handleDec1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDec1(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      const [n, d] = decimalToFraction(num);
      setN1(n);
      setD1(d);
    }
  };

  const handleDec2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDec2(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      const [n, d] = decimalToFraction(num);
      setN2(n);
      setD2(d);
    }
  };

  // Sync fraction to decimal
  useEffect(() => {
    if (typeof n1 === 'number' && typeof d1 === 'number' && d1 !== 0) {
      setDec1((n1 / d1).toString());
    }
  }, [n1, d1]);

  useEffect(() => {
    if (typeof n2 === 'number' && typeof d2 === 'number' && d2 !== 0) {
      setDec2((n2 / d2).toString());
    }
  }, [n2, d2]);

  // Reset recompose state when inputs change
  useEffect(() => {
    setIsRecomposed(false);
  }, [n1, d1, n2, d2]);

  const safeN1 = Math.max(0, Math.floor(Number(n1))) || 0;
  const safeD1 = Math.max(1, Math.floor(Number(d1))) || 1;
  const safeN2 = Math.max(0, Math.floor(Number(n2))) || 0;
  const safeD2 = Math.max(1, Math.floor(Number(d2))) || 1;

  const wholesX = Math.max(1, Math.ceil(safeN1 / safeD1));
  const wholesY = Math.max(1, Math.ceil(safeN2 / safeD2));

  // Cap wholes to prevent browser crash
  const renderWholesX = Math.min(wholesX, 10);
  const renderWholesY = Math.min(wholesY, 10);
  const isCapped = wholesX > 10 || wholesY > 10;

  // Calculate active pieces
  const activePieces: { globalCol: number, globalRow: number }[] = [];
  for (let wy = 0; wy < renderWholesY; wy++) {
    for (let wx = 0; wx < renderWholesX; wx++) {
      for (let row = 0; row < safeD2; row++) {
        for (let col = 0; col < safeD1; col++) {
          const globalCol = wx * safeD1 + col;
          const globalRow = wy * safeD2 + row;
          if (globalCol < safeN1 && globalRow < safeN2) {
            activePieces.push({ globalCol, globalRow });
          }
        }
      }
    }
  }

  const piecesPerWhole = safeD1 * safeD2;
  const packedWholes = Math.max(1, Math.ceil(activePieces.length / piecesPerWhole));

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-stone-50 text-stone-900 font-sans overflow-hidden">
      {/* Left Panel - Controls & Info */}
      <div className="w-full md:w-[700px] lg:w-[800px] flex-shrink-0 min-h-[50vh] md:h-full bg-white border-b md:border-b-0 md:border-r border-stone-200 flex flex-col p-6 md:p-8 overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        
        {/* Title */}
        <div className="bg-sky-50 border border-sky-200 text-sky-800 rounded-2xl p-4 md:p-6 mb-8 text-center shadow-sm">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Multiplicación de Fracciones</h1>
        </div>

        {/* Math Controls Container (flex-1 pushes explanations down) */}
        <div className="flex flex-col items-center justify-center flex-1 w-full mb-8">
          
          {/* Fractions Row */}
          <div className="flex items-center justify-center gap-4 md:gap-8 w-full">
            {/* Fraction 1 */}
            <div className="flex flex-col items-center">
              <input type="number" min="0" value={n1} onChange={e => setN1(e.target.value === '' ? '' : Number(e.target.value))} className="w-24 md:w-32 text-center text-5xl md:text-7xl font-bold bg-stone-50 border-b-4 border-stone-200 focus:border-sky-400 focus:bg-sky-50 outline-none rounded-t-xl transition-colors py-3 md:py-4" />
              <div className="w-full h-2 bg-stone-800 rounded-full my-2"></div>
              <input type="number" min="1" value={d1} onChange={e => setD1(e.target.value === '' ? '' : Number(e.target.value))} className="w-24 md:w-32 text-center text-5xl md:text-7xl font-bold bg-stone-50 border-t-4 border-stone-200 focus:border-sky-400 focus:bg-sky-50 outline-none rounded-b-xl transition-colors py-3 md:py-4" />
            </div>

            <X className="w-8 h-8 md:w-12 md:h-12 text-stone-400" />

            {/* Fraction 2 */}
            <div className="flex flex-col items-center">
              <input type="number" min="0" value={n2} onChange={e => setN2(e.target.value === '' ? '' : Number(e.target.value))} className="w-24 md:w-32 text-center text-5xl md:text-7xl font-bold bg-stone-50 border-b-4 border-stone-200 focus:border-sky-400 focus:bg-sky-50 outline-none rounded-t-xl transition-colors py-3 md:py-4" />
              <div className="w-full h-2 bg-stone-800 rounded-full my-2"></div>
              <input type="number" min="1" value={d2} onChange={e => setD2(e.target.value === '' ? '' : Number(e.target.value))} className="w-24 md:w-32 text-center text-5xl md:text-7xl font-bold bg-stone-50 border-t-4 border-stone-200 focus:border-sky-400 focus:bg-sky-50 outline-none rounded-b-xl transition-colors py-3 md:py-4" />
            </div>

            <Equal className="w-8 h-8 md:w-12 md:h-12 text-stone-400" />

            {/* Result Fraction */}
            <div className="flex flex-col items-center">
              <div className="w-24 md:w-32 text-center text-5xl md:text-7xl font-black text-sky-500 py-3 md:py-4">{safeN1 * safeN2}</div>
              <div className="w-full h-2 bg-stone-800 rounded-full my-2"></div>
              <div className="w-24 md:w-32 text-center text-5xl md:text-7xl font-black text-sky-500 py-3 md:py-4">{safeD1 * safeD2}</div>
            </div>
          </div>

          {/* Decimals Row (Huge) */}
          <div className="flex items-center justify-center gap-3 md:gap-6 w-full mt-8 md:mt-12 bg-stone-100/50 p-4 md:p-8 rounded-[2rem] border border-stone-200 shadow-inner">
            <input type="number" step="0.1" min="0" value={dec1} onChange={handleDec1Change} className="w-28 md:w-48 text-center text-4xl md:text-7xl font-black bg-white border-2 border-stone-200 px-2 py-4 md:py-6 rounded-2xl outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 text-stone-700 transition-all shadow-sm" placeholder="0.0" />
            
            <X className="w-8 h-8 md:w-12 md:h-12 text-stone-400" />
            
            <input type="number" step="0.1" min="0" value={dec2} onChange={handleDec2Change} className="w-28 md:w-48 text-center text-4xl md:text-7xl font-black bg-white border-2 border-stone-200 px-2 py-4 md:py-6 rounded-2xl outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 text-stone-700 transition-all shadow-sm" placeholder="0.0" />
            
            <Equal className="w-8 h-8 md:w-12 md:h-12 text-stone-400" />
            
            <div className="w-32 md:w-56 text-center text-4xl md:text-7xl font-black text-sky-600 bg-sky-100 border-2 border-sky-200 px-2 py-4 md:py-6 rounded-2xl shadow-sm">
              {((safeN1 * safeN2) / (safeD1 * safeD2)).toFixed(2).replace(/\.?0+$/, '')}
            </div>
          </div>

        </div>

        {/* Recompose Button */}
        <button
          onClick={() => setIsRecomposed(!isRecomposed)}
          className={`w-full py-5 md:py-6 px-6 rounded-2xl text-xl md:text-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-sm mb-8 ${
            isRecomposed 
              ? 'bg-stone-200 text-stone-700 hover:bg-stone-300' 
              : 'bg-sky-500 text-white hover:bg-sky-600 hover:shadow-md hover:-translate-y-1'
          }`}
        >
          {isRecomposed ? (
            <>
              <Undo2 className="w-6 h-6" />
              Ver Multiplicación
            </>
          ) : (
            <>
              <LayoutGrid className="w-6 h-6" />
              Recomponer Fracción
            </>
          )}
        </button>

        {/* Explanations (Pushed to bottom by mt-auto) */}
        <div className="space-y-3 mt-auto">
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
            <h3 className="text-sm font-bold text-stone-800 mb-1">1. La Cuadrícula</h3>
            <p className="text-stone-600 text-xs leading-relaxed">
              Cada entero se divide en <strong>{safeD1} columnas</strong> y <strong>{safeD2} filas</strong>. Los espacios vacíos punteados muestran las partes que faltan.
            </p>
          </div>
          <div className="bg-sky-50 p-4 rounded-xl border border-sky-200">
            <h3 className="text-sm font-bold text-sky-800 mb-1">2. Las Piezas (Celestes)</h3>
            <p className="text-sky-700 text-xs leading-relaxed">
              Al multiplicar, tomamos <strong>{safeN1} columnas</strong> y <strong>{safeN2} filas</strong>. Las piezas celestes representan las partes que realmente tenemos.
            </p>
          </div>
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
            <h3 className="text-sm font-bold text-stone-800 mb-1">3. Recomponer</h3>
            <p className="text-stone-600 text-xs leading-relaxed">
              Presiona el botón para juntar todas las piezas celestes. Así verás visualmente cuántos enteros y fracciones equivalentes forman.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Visualization */}
      <div className="flex-1 min-h-[50vh] md:h-full overflow-auto bg-stone-100/50 flex items-center justify-center p-8 relative">
        {isCapped && (
          <div className="absolute top-6 right-6 flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-bold shadow-sm z-20">
            <Info className="w-5 h-5" />
            Visualización limitada a 10x10 enteros
          </div>
        )}
        
        <LayoutGroup>
          <div className="flex flex-col items-center min-w-max">
            {!isRecomposed ? (
              /* Expanded Grid (Multiplication View) */
              <div 
                className="grid gap-8"
                style={{ 
                  gridTemplateColumns: `repeat(${renderWholesX}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${renderWholesY}, minmax(0, 1fr))`
                }}
              >
                {Array.from({ length: renderWholesY }).map((_, wy) => (
                  Array.from({ length: renderWholesX }).map((_, wx) => (
                    <div key={`whole-${wx}-${wy}`} className="relative border-[3px] border-stone-800 bg-white shadow-sm" style={{ width: '240px', height: '240px' }}>
                      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${safeD1}, 1fr)`, gridTemplateRows: `repeat(${safeD2}, 1fr)` }}>
                        {Array.from({ length: safeD2 }).map((_, row) => (
                          Array.from({ length: safeD1 }).map((_, col) => {
                            const globalCol = wx * safeD1 + col;
                            const globalRow = wy * safeD2 + row;
                            const isBoth = globalCol < safeN1 && globalRow < safeN2;

                            return isBoth ? (
                              <motion.div 
                                layoutId={`piece-${globalCol}-${globalRow}`}
                                key={`piece-${globalCol}-${globalRow}`}
                                className="bg-sky-300 border border-sky-400 shadow-inner z-10"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                              />
                            ) : (
                              <div 
                                key={`empty-${globalCol}-${globalRow}`}
                                className="bg-transparent border border-dashed border-stone-300"
                              />
                            );
                          })
                        ))}
                      </div>
                      <div className="absolute -top-3 -left-3 bg-stone-100 border-2 border-stone-800 text-stone-800 text-xs font-black w-6 h-6 flex items-center justify-center rounded-full z-20">
                        1
                      </div>
                    </div>
                  ))
                ))}
              </div>
            ) : (
              /* Packed Grid (Recomposed View) */
              <div className="flex flex-wrap gap-8 justify-center max-w-5xl">
                {Array.from({ length: packedWholes }).map((_, wIdx) => (
                  <div key={`packed-whole-${wIdx}`} className="relative border-[3px] border-stone-800 bg-white shadow-sm" style={{ width: '240px', height: '240px' }}>
                    <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${safeD1}, 1fr)`, gridTemplateRows: `repeat(${safeD2}, 1fr)` }}>
                      {Array.from({ length: piecesPerWhole }).map((_, cIdx) => {
                        const pieceIndex = wIdx * piecesPerWhole + cIdx;
                        const piece = activePieces[pieceIndex];

                        return piece ? (
                          <motion.div 
                            layoutId={`piece-${piece.globalCol}-${piece.globalRow}`}
                            key={`piece-${piece.globalCol}-${piece.globalRow}`}
                            className="bg-sky-400 border border-sky-500 shadow-inner z-10"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        ) : (
                          <div 
                            key={`empty-packed-${pieceIndex}`}
                            className="bg-stone-50 border border-dashed border-stone-300"
                          />
                        );
                      })}
                    </div>
                    <div className="absolute -top-3 -left-3 bg-stone-100 border-2 border-stone-800 text-stone-800 text-xs font-black w-6 h-6 flex items-center justify-center rounded-full z-20">
                      1
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    </div>
  );
}
