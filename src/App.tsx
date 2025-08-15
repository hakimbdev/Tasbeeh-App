import React, { useState, useEffect, useCallback } from 'react';
import { 
  RotateCcw, 
  Target, 
  Moon, 
  Sun, 
  Volume2,
  VolumeX,
  Settings
} from 'lucide-react';

interface TasbeehState {
  count: number;
  target: number;
  currentDhikr: string;
  isDarkMode: boolean;
  soundEnabled: boolean;
}

const DHIKR_LIST = [
  'سُبْحَانَ اللّهِ - Subhanallah',
  'الْحَمْدُ لِلّهِ - Alhamdulillah', 
  'اللّهُ أَكْبَرُ - Allahu Akbar',
  'لَا إِلَهَ إِلَّا اللّهُ - La ilaha illa Allah',
  'أَسْتَغْفِرُ اللّهَ - Astaghfirullah'
];

function App() {
  const [state, setState] = useState<TasbeehState>({
    count: 0,
    target: 33,
    currentDhikr: DHIKR_LIST[0],
    isDarkMode: false,
    soundEnabled: true
  });
  
  const [showSettings, setShowSettings] = useState(false);
  const [customTarget, setCustomTarget] = useState('33');

  // Load state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tasbeeh-state');
    if (saved) {
      try {
        const parsedState = JSON.parse(saved);
        setState(prev => ({ ...prev, ...parsedState }));
        setCustomTarget(parsedState.target?.toString() || '33');
      } catch (error) {
        console.error('Failed to load saved state:', error);
      }
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('tasbeeh-state', JSON.stringify(state));
  }, [state]);

  // Play click sound
  const playClickSound = useCallback(() => {
    if (!state.soundEnabled) return;
    
    try {
      // Create audio context for click sound
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.log('Audio not supported');
    }
  }, [state.soundEnabled]);

  // Handle vibration
  const triggerVibration = useCallback(() => {
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, []);

  // Increment counter
  const incrementCount = useCallback(() => {
    setState(prev => ({ ...prev, count: prev.count + 1 }));
    playClickSound();
    triggerVibration();
  }, [playClickSound, triggerVibration]);

  // Reset counter
  const resetCount = useCallback(() => {
    setState(prev => ({ ...prev, count: 0 }));
  }, []);

  // Calculate progress
  const progress = Math.min((state.count / state.target) * 100, 100);
  const isComplete = state.count >= state.target;

  // Handle target change
  const handleTargetChange = () => {
    const newTarget = parseInt(customTarget);
    if (newTarget > 0) {
      setState(prev => ({ ...prev, target: newTarget }));
      setShowSettings(false);
    }
  };

  // Toggle dark mode
  const toggleDarkMode = () => {
    setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  };

  // Toggle sound
  const toggleSound = () => {
    setState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  // Change dhikr
  const changeDhikr = (dhikr: string) => {
    setState(prev => ({ ...prev, currentDhikr: dhikr }));
  };

  const isDark = state.isDarkMode;

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50'
    }`}>
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className={`text-center mb-8 p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
          isDark 
            ? 'bg-slate-800/50 border-slate-700 text-slate-100' 
            : 'bg-white/70 border-white/50 text-slate-800'
        }`}>
          <h1 className="text-2xl font-bold mb-2">Digital Tasbeeh</h1>
          <p className={`text-sm opacity-75 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Digital Prayer Beads
          </p>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={toggleDarkMode}
            className={`p-3 rounded-full transition-all duration-200 ${
              isDark 
                ? 'bg-slate-700 hover:bg-slate-600 text-yellow-400' 
                : 'bg-white hover:bg-slate-50 text-slate-700'
            } shadow-lg hover:scale-105`}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
          </button>

          <button
            onClick={toggleSound}
            className={`p-3 rounded-full transition-all duration-200 ${
              isDark 
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' 
                : 'bg-white hover:bg-slate-50 text-slate-700'
            } shadow-lg hover:scale-105`}
            aria-label={state.soundEnabled ? 'Disable sound' : 'Enable sound'}
          >
            {state.soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-3 rounded-full transition-all duration-200 ${
              isDark 
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' 
                : 'bg-white hover:bg-slate-50 text-slate-700'
            } shadow-lg hover:scale-105`}
            aria-label="Settings"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className={`mb-6 p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
            isDark 
              ? 'bg-slate-800/50 border-slate-700' 
              : 'bg-white/70 border-white/50'
          }`}>
            <h3 className={`font-semibold mb-4 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              Settings
            </h3>
            
            {/* Target Setting */}
            <div className="mb-4">
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>
                Target Count
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  min="1"
                  className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                    isDark 
                      ? 'bg-slate-700 border-slate-600 text-slate-200 focus:border-slate-500' 
                      : 'bg-white border-slate-200 text-slate-800 focus:border-emerald-400'
                  } focus:outline-none focus:ring-2 focus:ring-emerald-400/20`}
                />
                <button
                  onClick={handleTargetChange}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium"
                >
                  Set
                </button>
              </div>
            </div>

            {/* Dhikr Selection */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>
                Select Dhikr
              </label>
              <div className="space-y-2">
                {DHIKR_LIST.map((dhikr) => (
                  <button
                    key={dhikr}
                    onClick={() => changeDhikr(dhikr)}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 ${
                      state.currentDhikr === dhikr
                        ? isDark 
                          ? 'bg-emerald-700 text-white' 
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : isDark 
                          ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' 
                          : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <div className="text-sm">{dhikr}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Current Dhikr Display */}
        <div className={`text-center mb-8 p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
          isDark 
            ? 'bg-slate-800/50 border-slate-700' 
            : 'bg-white/70 border-white/50'
        }`}>
          <div className={`text-lg font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            Current Dhikr
          </div>
          <div className={`text-xl font-semibold mt-2 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
            {state.currentDhikr}
          </div>
        </div>

        {/* Counter Display */}
        <div className={`text-center mb-8 p-8 rounded-3xl backdrop-blur-sm border transition-all duration-300 ${
          isDark 
            ? 'bg-slate-800/50 border-slate-700' 
            : 'bg-white/80 border-white/60'
        } ${isComplete ? 'ring-4 ring-emerald-400/50' : ''}`}>
          <div className={`text-6xl font-bold mb-2 transition-all duration-300 ${
            isComplete 
              ? 'text-emerald-500' 
              : isDark ? 'text-slate-100' : 'text-slate-800'
          }`}>
            {state.count}
          </div>
          <div className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            of {state.target}
          </div>
          
          {/* Progress Bar */}
          <div className={`mt-4 h-3 rounded-full overflow-hidden ${
            isDark ? 'bg-slate-700' : 'bg-slate-200'
          }`}>
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={`text-sm mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {progress.toFixed(1)}% Complete
          </div>
        </div>

        {/* Main Action Buttons */}
        <div className="space-y-4">
          {/* Count Button */}
          <button
            onClick={incrementCount}
            className={`w-full py-6 px-8 text-xl font-semibold rounded-2xl transition-all duration-200 transform active:scale-95 ${
              isDark
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white'
            } shadow-xl hover:shadow-2xl`}
            aria-label={`Count dhikr. Current count: ${state.count}`}
          >
            Count ({state.count})
          </button>

          {/* Reset Button */}
          <button
            onClick={resetCount}
            className={`w-full py-4 px-8 text-lg font-medium rounded-xl transition-all duration-200 transform active:scale-95 flex items-center justify-center gap-2 ${
              isDark
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600'
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
            } shadow-lg hover:shadow-xl`}
            aria-label="Reset counter to zero"
          >
            <RotateCcw className="w-5 h-5" />
            Reset Counter
          </button>
        </div>

        {/* Completion Message */}
        {isComplete && (
          <div className={`mt-6 text-center p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
            isDark 
              ? 'bg-emerald-900/50 border-emerald-700 text-emerald-300' 
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}>
            <div className="text-lg font-semibold mb-1">🎉 Congratulations!</div>
            <div className="text-sm">You have completed your target of {state.target} dhikr!</div>
          </div>
        )}

        {/* Footer */}
        <div className={`text-center mt-8 text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
          <p>May Allah accept your dhikr</p>
          <p className="text-xs mt-1">بارک اللہ فیکم</p>
        </div>
      </div>
    </div>
  );
}

export default App;