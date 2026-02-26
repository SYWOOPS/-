import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bomb, Flag, RefreshCw, Trophy, AlertTriangle, Settings2, Clock } from 'lucide-react';
import { Difficulty, GameSettings, Cell, GameStatus, DIFFICULTIES } from '../types';

const TotoroHead = () => (
  <svg viewBox="0 0 100 100" className="w-10 h-10">
    <ellipse cx="50" cy="60" rx="40" ry="35" fill="#9E9E9E" stroke="#424242" strokeWidth="1" />
    <ellipse cx="50" cy="55" rx="30" ry="25" fill="#E0E0E0" />
    {/* Ears */}
    <path d="M 30 35 Q 25 10 35 30" fill="#9E9E9E" stroke="#424242" strokeWidth="1" />
    <path d="M 70 35 Q 75 10 65 30" fill="#9E9E9E" stroke="#424242" strokeWidth="1" />
    {/* Eyes */}
    <circle cx="38" cy="45" r="4" fill="white" stroke="black" strokeWidth="0.5" />
    <circle cx="38" cy="45" r="1.5" fill="black" />
    <circle cx="62" cy="45" r="4" fill="white" stroke="black" strokeWidth="0.5" />
    <circle cx="62" cy="45" r="1.5" fill="black" />
    {/* Nose */}
    <path d="M 47 48 L 53 48 L 50 51 Z" fill="black" />
    {/* Belly Marks */}
    <path d="M 45 60 Q 50 55 55 60" fill="none" stroke="#424242" strokeWidth="2" />
    <path d="M 40 65 Q 45 60 50 65" fill="none" stroke="#424242" strokeWidth="2" />
    <path d="M 50 65 Q 55 60 60 65" fill="none" stroke="#424242" strokeWidth="2" />
  </svg>
);

const SootSprite = ({ className }: { className?: string }) => (
  <motion.div 
    animate={{ 
      scale: [1, 1.1, 1],
      rotate: [0, 5, -5, 0]
    }}
    transition={{ duration: 0.5, repeat: Infinity }}
    className={className}
  >
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="40" fill="black" />
      {/* Fuzzy bits */}
      {[...Array(12)].map((_, i) => (
        <line 
          key={i}
          x1="50" y1="50" 
          x2={50 + 45 * Math.cos(i * Math.PI / 6)} 
          y2={50 + 45 * Math.sin(i * Math.PI / 6)} 
          stroke="black" strokeWidth="4" 
        />
      ))}
      <circle cx="40" cy="45" r="8" fill="white" />
      <circle cx="40" cy="45" r="3" fill="black" />
      <circle cx="60" cy="45" r="8" fill="white" />
      <circle cx="60" cy="45" r="3" fill="black" />
    </svg>
  </motion.div>
);

const Kodama = () => (
  <svg viewBox="0 0 100 100" className="w-24 h-24">
    <ellipse cx="50" cy="45" rx="35" ry="40" fill="#F5F5F5" stroke="#D1D1D1" strokeWidth="1" />
    <circle cx="35" cy="40" r="6" fill="#333" />
    <circle cx="65" cy="40" r="6" fill="#333" />
    <circle cx="50" cy="65" r="8" fill="#333" />
    <motion.path 
      d="M 40 20 Q 50 15 60 20" 
      fill="none" stroke="#D1D1D1" strokeWidth="1"
      animate={{ rotate: [0, 5, -5, 0] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  </svg>
);

const Minesweeper: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const [settings, setSettings] = useState<GameSettings>(DIFFICULTIES.Beginner);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [status, setStatus] = useState<GameStatus>('ready');
  const [minesLeft, setMinesLeft] = useState(settings.mines);
  const [timer, setTimer] = useState(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);
  const [sprites, setSprites] = useState<{ id: number; x: number; y: number }[]>([]);

  const createGrid = useCallback((rows: number, cols: number, mines: number): Cell[][] => {
    const newGrid: Cell[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
        });
      }
      newGrid.push(row);
    }

    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (!newGrid[r][c].isMine) {
        newGrid[r][c].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate neighbor mines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!newGrid[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newGrid[nr][nc].isMine) {
                count++;
              }
            }
          }
          newGrid[r][c].neighborMines = count;
        }
      }
    }

    return newGrid;
  }, []);

  const initGame = useCallback(() => {
    const newGrid = createGrid(settings.rows, settings.cols, settings.mines);
    setGrid(newGrid);
    setStatus('ready');
    setMinesLeft(settings.mines);
    setTimer(0);
    setSprites([]);
    if (timerInterval) clearInterval(timerInterval);
    setTimerInterval(null);
  }, [settings, createGrid, timerInterval]);

  useEffect(() => {
    initGame();
    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [settings]);

  const startTimer = () => {
    if (!timerInterval) {
      const interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
      setTimerInterval(interval);
    }
  };

  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  };

  const triggerSprites = () => {
    const newSprites = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 600 - 300,
      y: Math.random() * 600 - 300,
    }));
    setSprites(newSprites);
  };

  const revealCell = (r: number, c: number) => {
    if (status === 'lost' || status === 'won' || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

    if (status === 'ready') {
      setStatus('playing');
      startTimer();
    }

    const newGrid = [...grid.map((row) => [...row])];
    
    if (newGrid[r][c].isMine) {
      // Game Over
      newGrid[r][c].isRevealed = true;
      // Reveal all mines
      newGrid.forEach(row => row.forEach(cell => {
        if (cell.isMine) cell.isRevealed = true;
      }));
      setGrid(newGrid);
      setStatus('lost');
      stopTimer();
      triggerSprites();
      return;
    }

    const revealRecursive = (row: number, col: number) => {
      if (row < 0 || row >= settings.rows || col < 0 || col >= settings.cols || newGrid[row][col].isRevealed || newGrid[row][col].isFlagged) return;

      newGrid[row][col].isRevealed = true;

      if (newGrid[row][col].neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            revealRecursive(row + dr, col + dc);
          }
        }
      }
    };

    revealRecursive(r, c);
    setGrid(newGrid);

    // Check Win
    const allNonMinesRevealed = newGrid.every(row => 
      row.every(cell => cell.isMine || cell.isRevealed)
    );
    if (allNonMinesRevealed) {
      setStatus('won');
      setMinesLeft(0);
      stopTimer();
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (status === 'lost' || status === 'won' || grid[r][c].isRevealed) return;

    if (status === 'ready') {
      setStatus('playing');
      startTimer();
    }

    const newGrid = [...grid.map((row) => [...row])];
    const isFlagged = !newGrid[r][c].isFlagged;
    newGrid[r][c].isFlagged = isFlagged;
    setGrid(newGrid);
    setMinesLeft((prev) => isFlagged ? prev - 1 : prev + 1);
  };

  const getNumberColor = (num: number) => {
    const colors = [
      '', 'text-emerald-600', 'text-amber-600', 'text-rose-500', 
      'text-indigo-500', 'text-orange-600', 'text-teal-500', 
      'text-slate-800', 'text-slate-400'
    ];
    return colors[num] || 'text-slate-400';
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#e8f5e9] p-4 font-serif relative overflow-hidden">
      {/* Soot Sprite Animation Overlay */}
      <AnimatePresence>
        {status === 'lost' && sprites.map((sprite) => (
          <motion.div
            key={sprite.id}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{ 
              x: sprite.x, 
              y: sprite.y, 
              scale: 1.2, 
              opacity: 1,
              transition: { duration: 0.8, ease: "backOut" }
            }}
            exit={{ opacity: 0 }}
            className="absolute z-50 pointer-events-none"
            style={{ left: '50%', top: '50%' }}
          >
            <SootSprite className="w-16 h-16" />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Background Leaves/Nature feel */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-emerald-800 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-amber-800 rounded-full blur-3xl" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#fffdf7] rounded-[2rem] shadow-2xl p-8 max-w-full overflow-auto border-8 border-[#8d6e63]/20 relative z-10"
      >
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-[#f5f5f5] rounded-full border border-slate-200 shadow-sm">
              <TotoroHead />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#4e342e] font-serif">Forest Spirits</h1>
              <p className="text-sm text-emerald-700 font-medium italic">Find the Kodama, avoid Soot Sprites</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#f1f8e9] p-2 rounded-full border border-emerald-100">
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDifficulty(d);
                  setSettings(DIFFICULTIES[d]);
                }}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  difficulty === d 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'text-emerald-800 hover:bg-emerald-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6 px-4">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">Sprites</span>
              <div className="flex items-center gap-2 text-2xl font-mono font-bold text-[#4e342e]">
                <SootSprite className="w-5 h-5" />
                {String(minesLeft).padStart(3, '0')}
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-1">Journey</span>
              <div className="flex items-center gap-2 text-2xl font-mono font-bold text-[#4e342e]">
                <Clock className="w-5 h-5 text-amber-600" />
                {String(timer).padStart(3, '0')}
              </div>
            </div>
          </div>

          <button
            onClick={initGame}
            className="p-3 bg-white border-2 border-emerald-100 rounded-full hover:bg-emerald-50 transition-colors shadow-md group"
          >
            <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.5 }}>
              <TotoroHead />
            </motion.div>
          </button>
        </div>

        <div 
          className="grid gap-1.5 p-4 bg-[#f9fbe7] rounded-3xl border-4 border-[#c5e1a5]"
          style={{ 
            gridTemplateColumns: `repeat(${settings.cols}, minmax(0, 1fr))`,
            width: 'fit-content'
          }}
        >
          {grid.map((row, r) => 
            row.map((cell, c) => (
              <motion.div
                key={`${r}-${c}`}
                whileHover={!cell.isRevealed ? { scale: 1.08, zIndex: 10 } : {}}
                whileTap={!cell.isRevealed ? { scale: 0.92 } : {}}
                onClick={() => revealCell(r, c)}
                onContextMenu={(e) => toggleFlag(e, r, c)}
                className={`
                  w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-sm md:text-base font-bold rounded-xl cursor-pointer transition-all
                  ${cell.isRevealed 
                    ? 'bg-white shadow-inner' 
                    : 'bg-[#dcedc8] hover:bg-[#c5e1a5] shadow-[0_4px_0_0_rgba(139,195,74,0.4)]'}
                `}
              >
                {cell.isRevealed ? (
                  cell.isMine ? (
                    <SootSprite className="w-7 h-7" />
                  ) : (
                    cell.neighborMines > 0 && (
                      <span className={getNumberColor(cell.neighborMines)}>
                        {cell.neighborMines}
                      </span>
                    )
                  )
                ) : (
                  cell.isFlagged && <div className="w-4 h-4 bg-rose-400 rounded-full shadow-sm" />
                )}
              </motion.div>
            ))
          )}
        </div>

        <AnimatePresence>
          {(status === 'won' || status === 'lost') && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="mt-10 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between border-4 border-emerald-100 bg-white shadow-xl"
            >
              <div className="flex items-center gap-8 mb-6 md:mb-0">
                <div className={`p-4 rounded-full border-2 ${status === 'won' ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                  {status === 'won' ? (
                    <div className="w-20 h-20 flex items-center justify-center">
                      <TotoroHead />
                    </div>
                  ) : (
                    <Kodama />
                  )}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-[#4e342e] font-serif">
                    {status === 'won' ? 'The Forest Rejoices!' : 'Lost in the Soot...'}
                  </h2>
                  <p className="text-md text-slate-500 italic mt-1">
                    {status === 'won' ? `A peaceful journey of ${timer}s.` : 'The Soot Sprites have taken over!'}
                  </p>
                </div>
              </div>
              <button
                onClick={initGame}
                className="px-10 py-4 bg-emerald-700 text-white rounded-full font-bold hover:bg-emerald-800 transition-all shadow-lg hover:shadow-emerald-200/50 active:scale-95"
              >
                Begin Anew
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-10 text-center">
        <p className="text-sm font-medium text-emerald-800/60 italic tracking-widest">
          "A heart's a heavy burden." — Sophie
        </p>
      </div>
    </div>
  );
};

export default Minesweeper;
