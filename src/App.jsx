import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Music, Star, Trophy, Play, CheckCircle2, XCircle, Settings, BarChart3, Clock, AlertTriangle, RotateCcw, Layers, Mic, Keyboard, BluetoothConnected, RefreshCw, Info, Bug } from 'lucide-react';

// ==========================================
// 🚨 iOS Web MIDI Browser 防崩潰與事件轉發補丁 🚨
// ==========================================
if (typeof window !== 'undefined') {
  if (!window._callback_receiveMIDIMessage) {
    window._callback_receiveMIDIMessage = function(e) {
      console.warn("Intercepted iOS MIDI callback:", e);
    };
  }
}

// ==========================================
// 1. 遊戲資料庫 (音符與頻率)
// 加入 octave 以便 MIDI 模式嚴格比對
// ==========================================
const ALL_NOTES = [
  // --- 高音譜 (Treble Clef) ---
  { id: 'T_A3', name: 'La', letter: 'A', octave: 3, clef: 'treble', range: 'down', y: 140, freq: 220.00 },
  { id: 'T_B3', name: 'Si', letter: 'B', octave: 3, clef: 'treble', range: 'down', y: 130, freq: 246.94 },
  { id: 'T_C4', name: 'Do', letter: 'C', octave: 4, clef: 'treble', range: 'basic', y: 120, freq: 261.63 },
  { id: 'T_D4', name: 'Re', letter: 'D', octave: 4, clef: 'treble', range: 'basic', y: 110, freq: 293.66 },
  { id: 'T_E4', name: 'Mi', letter: 'E', octave: 4, clef: 'treble', range: 'basic', y: 100, freq: 329.63 },
  { id: 'T_F4', name: 'Fa', letter: 'F', octave: 4, clef: 'treble', range: 'basic', y: 90,  freq: 349.23 },
  { id: 'T_G4', name: 'Sol', letter: 'G', octave: 4, clef: 'treble', range: 'basic', y: 80,  freq: 392.00 },
  { id: 'T_A4', name: 'La', letter: 'A', octave: 4, clef: 'treble', range: 'basic', y: 70,  freq: 440.00 },
  { id: 'T_B4', name: 'Si', letter: 'B', octave: 4, clef: 'treble', range: 'basic', y: 60,  freq: 493.88 },
  { id: 'T_C5', name: 'Do', letter: 'C', octave: 5, clef: 'treble', range: 'basic', y: 50,  freq: 523.25 },
  { id: 'T_D5', name: 'Re', letter: 'D', octave: 5, clef: 'treble', range: 'basic', y: 40,  freq: 587.33 },
  { id: 'T_E5', name: 'Mi', letter: 'E', octave: 5, clef: 'treble', range: 'basic', y: 30,  freq: 659.25 },
  { id: 'T_F5', name: 'Fa', letter: 'F', octave: 5, clef: 'treble', range: 'basic', y: 20,  freq: 698.46 },
  { id: 'T_G5', name: 'Sol', letter: 'G', octave: 5, clef: 'treble', range: 'basic', y: 10,  freq: 783.99 },
  { id: 'T_A5', name: 'La', letter: 'A', octave: 5, clef: 'treble', range: 'basic', y: 0,   freq: 880.00 },
  { id: 'T_B5', name: 'Si', letter: 'B', octave: 5, clef: 'treble', range: 'up',   y: -10, freq: 987.77 },
  { id: 'T_C6', name: 'Do', letter: 'C', octave: 6, clef: 'treble', range: 'up',   y: -20, freq: 1046.50 },

  // --- 低音譜 (Bass Clef) ---
  { id: 'B_C2', name: 'Do', letter: 'C', octave: 2, clef: 'bass', range: 'down', y: 260, freq: 65.41 },
  { id: 'B_D2', name: 'Re', letter: 'D', octave: 2, clef: 'bass', range: 'down', y: 250, freq: 73.42 },
  { id: 'B_E2', name: 'Mi', letter: 'E', octave: 2, clef: 'bass', range: 'basic', y: 240, freq: 82.41 },
  { id: 'B_F2', name: 'Fa', letter: 'F', octave: 2, clef: 'bass', range: 'basic', y: 230, freq: 87.31 },
  { id: 'B_G2', name: 'Sol', letter: 'G', octave: 2, clef: 'bass', range: 'basic', y: 220, freq: 98.00 },
  { id: 'B_A2', name: 'La', letter: 'A', octave: 2, clef: 'bass', range: 'basic', y: 210, freq: 110.00 },
  { id: 'B_B2', name: 'Si', letter: 'B', octave: 2, clef: 'bass', range: 'basic', y: 200, freq: 123.47 },
  { id: 'B_C3', name: 'Do', letter: 'C', octave: 3, clef: 'bass', range: 'basic', y: 190, freq: 130.81 },
  { id: 'B_D3', name: 'Re', letter: 'D', octave: 3, clef: 'bass', range: 'basic', y: 180, freq: 146.83 },
  { id: 'B_E3', name: 'Mi', letter: 'E', octave: 3, clef: 'bass', range: 'basic', y: 170, freq: 164.81 },
  { id: 'B_F3', name: 'Fa', letter: 'F', octave: 3, clef: 'bass', range: 'basic', y: 160, freq: 174.61 },
  { id: 'B_G3', name: 'Sol', letter: 'G', octave: 3, clef: 'bass', range: 'basic', y: 150, freq: 196.00 },
  { id: 'B_A3', name: 'La', letter: 'A', octave: 3, clef: 'bass', range: 'basic', y: 140, freq: 220.00 },
  { id: 'B_B3', name: 'Si', letter: 'B', octave: 3, clef: 'bass', range: 'basic', y: 130, freq: 246.94 },
  { id: 'B_C4', name: 'Do', letter: 'C', octave: 4, clef: 'bass', range: 'basic', y: 120, freq: 261.63 },
  { id: 'B_D4', name: 'Re', letter: 'D', octave: 4, clef: 'bass', range: 'up',   y: 110, freq: 293.66 },
  { id: 'B_E4', name: 'Mi', letter: 'E', octave: 4, clef: 'bass', range: 'up',   y: 100, freq: 329.63 },
];

const BUTTONS = [
  { letter: 'C', name: 'Do', color: 'bg-red-500 hover:bg-red-400', shadow: 'shadow-red-700' },
  { letter: 'D', name: 'Re', color: 'bg-orange-500 hover:bg-orange-400', shadow: 'shadow-orange-700' },
  { letter: 'E', name: 'Mi', color: 'bg-yellow-400 hover:bg-yellow-300 text-yellow-900', shadow: 'shadow-yellow-600' },
  { letter: 'F', name: 'Fa', color: 'bg-green-500 hover:bg-green-400', shadow: 'shadow-green-700' },
  { letter: 'G', name: 'Sol', color: 'bg-blue-500 hover:bg-blue-400', shadow: 'shadow-blue-700' },
  { letter: 'A', name: 'La', color: 'bg-indigo-500 hover:bg-indigo-400', shadow: 'shadow-indigo-700' },
  { letter: 'B', name: 'Si', color: 'bg-purple-500 hover:bg-purple-400', shadow: 'shadow-purple-700' },
];

const noteStrings = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const TIME_LIMIT = 5000;

// ==========================================
// 麥克風音高偵測演算法
// ==========================================
function autoCorrelate(buf, sampleRate) {
  let SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    let val = buf[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.02) return -1; 

  let r1 = 0, r2 = SIZE - 1, thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++)
    if (Math.abs(buf[i]) < thres) { r1 = i; break; }
  for (let i = 1; i < SIZE / 2; i++)
    if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }

  buf = buf.slice(r1, r2);
  SIZE = buf.length;

  let c = new Array(SIZE).fill(0);
  for (let i = 0; i < SIZE; i++)
    for (let j = 0; j < SIZE - i; j++)
      c[i] = c[i] + buf[j] * buf[j + i];

  let d = 0; while (c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < SIZE; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }
  let T0 = maxpos;
  let x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
  let a = (x1 + x3 - 2 * x2) / 2;
  let b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  return sampleRate / T0;
}

// ==========================================
// 2. UI 輔助元件：時間進度條
// ==========================================
const TimerBar = ({ startTime, isWaiting }) => {
  const [progress, setProgress] = useState(100);
  const [colorClass, setColorClass] = useState('bg-green-500 shadow-green-400');

  useEffect(() => {
    if (!startTime || isWaiting) return;
    let animationFrameId;
    const updateTimer = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, TIME_LIMIT - elapsed);
      const percentage = (remaining / TIME_LIMIT) * 100;
      setProgress(percentage);

      if (percentage > 50) setColorClass('bg-green-500 shadow-green-400');
      else if (percentage > 20) setColorClass('bg-yellow-400 shadow-yellow-300');
      else setColorClass('bg-red-500 shadow-red-400 animate-pulse');

      if (remaining > 0) animationFrameId = requestAnimationFrame(updateTimer);
    };
    animationFrameId = requestAnimationFrame(updateTimer);
    return () => cancelAnimationFrame(animationFrameId);
  }, [startTime, isWaiting]);

  return (
    <div className="w-full max-w-2xl h-3 bg-gray-200 rounded-full mb-4 overflow-hidden shadow-inner flex-shrink-0">
      <div 
        className={`h-full ${colorClass} transition-colors duration-100 ease-linear shadow-[0_0_10px_rgba(0,0,0,0.5)]`} 
        style={{ width: `${progress}%` }} 
      />
    </div>
  );
};

// ==========================================
// 3. 主程式與狀態管理
// ==========================================
export default function App() {
  const [gameState, setGameState] = useState('settings'); 
  
  // 設定狀態
  const [settings, setSettings] = useState({
    clefTreble: true, clefBass: true, rangeBasic: true, rangeUp: false, rangeDown: false,
    questions: 30, gameMode: 'sequence', inputMode: 'virtual'
  });

  const [pool, setPool] = useState([]);
  const [queue, setQueue] = useState([]); 
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState(null); 
  const [isWaiting, setIsWaiting] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [noteStartTime, setNoteStartTime] = useState(0);
  const [countdownTick, setCountdownTick] = useState(null);
  const [stats, setStats] = useState({});
  
  // MIDI 專屬狀態
  const [midiStatus, setMidiStatus] = useState('idle'); 
  const [availableMidiInputs, setAvailableMidiInputs] = useState([]);
  const [selectedMidiId, setSelectedMidiId] = useState(null);
  const [midiTestNote, setMidiTestNote] = useState(null);
  const [detectedPitch, setDetectedPitch] = useState(null);
  
  // Debug Log
  const [midiErrorDetail, setMidiErrorDetail] = useState('');
  const [showDebug, setShowDebug] = useState(false);
  const [debugLog, setDebugLog] = useState("");

  const addDebugLog = (msg) => {
    const time = new Date().toLocaleTimeString();
    setDebugLog(prev => `[${time}] ${msg}\n` + prev);
  };

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const micFrameRef = useRef(null);
  const midiAccessRef = useRef(null);
  const stableCountRef = useRef(0);
  const targetLetterRef = useRef(null);
  const testTimeoutRef = useRef(null);
  
  const gameStateRef = useRef(gameState);
  const isWaitingRef = useRef(isWaiting);
  const handleGuessRef = useRef(null);
  const inputModeRef = useRef(settings.inputMode);
  
  // 🚨 新增 queueRef 解決事件監聽器的閉包過期問題
  const queueRef = useRef(queue); 

  // 🚨 MIDI 防呆緩衝狀態 🚨
  const midiBufferTimeoutRef = useRef(null);
  const midiCurrentNotesRef = useRef(new Set()); // 記錄 30ms 內收到的所有音

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { isWaitingRef.current = isWaiting; }, [isWaiting]);
  useEffect(() => { targetLetterRef.current = queue.length > 0 ? queue[0].note.letter : null; }, [queue]);
  useEffect(() => { inputModeRef.current = settings.inputMode; }, [settings.inputMode]);
  useEffect(() => { queueRef.current = queue; }, [queue]); // 🚨 確保隨時拿到最新的題目

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    osc.start();
    osc.stop(audioCtxRef.current.currentTime + 0.01);
  };

  const playTone = (freq, type = 'sine', duration = 0.8) => {
    if (settings.inputMode !== 'virtual' || !audioCtxRef.current) return; 
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const listenToMic = useCallback(() => {
    if (!analyserRef.current || (gameStateRef.current !== 'playing' && gameStateRef.current !== 'countdown')) return;
    const buffer = new Float32Array(analyserRef.current.fftSize);
    analyserRef.current.getFloatTimeDomainData(buffer);
    const pitch = autoCorrelate(buffer, audioCtxRef.current.sampleRate);
    if (pitch > -1 && gameStateRef.current === 'playing') {
      const midiNum = Math.round(12 * (Math.log(pitch / 440) / Math.log(2)) + 69);
      const noteStr = noteStrings[midiNum % 12];
      setDetectedPitch(noteStr);
      const expected = targetLetterRef.current;
      if (expected && noteStr === expected && !isWaitingRef.current) {
        stableCountRef.current += 1;
        if (stableCountRef.current >= 12) {
          // Mic 模式維持寬容判定，只送字母
          if (handleGuessRef.current) handleGuessRef.current(noteStr);
          stableCountRef.current = 0;
        }
      } else { stableCountRef.current = 0; }
    } else {
      setDetectedPitch(null);
      stableCountRef.current = 0;
    }
    micFrameRef.current = requestAnimationFrame(listenToMic);
  }, []);

  const startMicAndListen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const source = audioCtxRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048; 
      source.connect(analyserRef.current);
      listenToMic();
    } catch (err) {
      console.error("Mic access denied", err);
      setSettings(s => ({...s, inputMode: 'virtual'}));
      alert("無法存取麥克風，已自動切換回【虛擬按鍵】模式。");
    }
  };

  // 🚨 強化版 iOS 裝置提取
  const getMidiInputsArray = (midiAccess) => {
    if (!midiAccess || !midiAccess.inputs) return [];
    let inputs = [];
    try {
      if (typeof midiAccess.inputs.forEach === 'function') {
        addDebugLog(`提取方式: Map.forEach`);
        midiAccess.inputs.forEach(input => inputs.push(input));
      } else if (typeof midiAccess.inputs.values === 'function') {
        addDebugLog(`提取方式: inputs.values() Iteration`);
        for (let input of midiAccess.inputs.values()) inputs.push(input);
      } else if (Array.isArray(midiAccess.inputs)) {
        addDebugLog(`提取方式: Array`);
        inputs = midiAccess.inputs;
      } else if (typeof midiAccess.inputs === 'object') {
        addDebugLog(`提取方式: Object values`);
        inputs = Object.values(midiAccess.inputs);
      } else if (typeof midiAccess.inputs === 'function') {
         addDebugLog(`提取方式: Function call`);
         inputs = midiAccess.inputs() || [];
      }
    } catch(e) {
      addDebugLog(`提取 Inputs 時發生例外: ${e.message}`);
    }
    return inputs;
  };

  const updateDeviceList = (midiAccess, source = 'Scan') => {
    addDebugLog(`-- 執行 updateDeviceList (${source}) --`);
    const inputsList = getMidiInputsArray(midiAccess);
    addDebugLog(`成功提取了 ${inputsList.length} 個設備物件`);
    
    const inputs = inputsList.map(input => ({
      id: input.id || Math.random().toString(), // 防呆沒有ID的裝置
      name: input.name || '未知 MIDI 設備',
      port: input
    }));
    
    inputs.forEach(i => addDebugLog(`發現設備: ID=${i.id}, Name=${i.name}`));
    setAvailableMidiInputs(inputs);
  };

  const processMIDIBuffer = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;
    
    // 如果因為動畫還在跑，isWaitingRef 是 true，但我們允許「搶答」！
    // 🚨 這裡改用 queueRef.current 避免抓到遊戲啟動前的空陣列
    if (queueRef.current.length === 0) return;

    const currentNotes = Array.from(midiCurrentNotesRef.current);
    midiCurrentNotesRef.current.clear(); // 清空 buffer
    midiBufferTimeoutRef.current = null;

    if (currentNotes.length === 0) return; // 沒收到有效 note on

    // 把收到的 MIDI 音轉成 { letter, octave } 格式傳給 handleGuess
    // 這裡我們把收到的所有音都一起傳給 handleGuess 處理
    if (handleGuessRef.current) {
        handleGuessRef.current(currentNotes, true); // true 表示來自 MIDI
    }

  }, []); // 🚨 移除 queue 依賴，完全依靠 Ref 來抓最新狀態

  const handleMIDIMessage = useCallback((message) => {
    if (inputModeRef.current !== 'midi') return;
    
    if (!message || !message.data) return;

    const command = message.data[0];
    const note = message.data[1];
    const velocity = message.data[2];

    // 處理 Note On (力道 > 0)
    if (command >= 144 && command <= 159 && velocity > 0) {
      const noteStr = noteStrings[note % 12];
      const octave = Math.floor(note / 12) - 1; 
      const noteIdentifier = `${noteStr}${octave}`; // 例如 C4

      if (gameStateRef.current === 'settings') {
        setMidiTestNote(noteIdentifier);
        if (testTimeoutRef.current) clearTimeout(testTimeoutRef.current);
        testTimeoutRef.current = setTimeout(() => setMidiTestNote(null), 1500);
      } 
      else if (gameStateRef.current === 'playing') {
        setDetectedPitch(noteIdentifier); 
        
        // 🚨 緩衝窗機制：收集 30ms 內的所有按鍵 🚨
        midiCurrentNotesRef.current.add(noteIdentifier);
        if (!midiBufferTimeoutRef.current) {
            midiBufferTimeoutRef.current = setTimeout(processMIDIBuffer, 30);
        }
      }
    }
  }, [processMIDIBuffer]);

  const scanMIDIDevices = async () => {
    setMidiStatus('scanning');
    setSelectedMidiId(null);
    setAvailableMidiInputs([]);
    setMidiErrorDetail('');
    setDebugLog(''); // 清空 Log
    addDebugLog('=== 開始請求 MIDI 存取權限 ===');
    
    if (navigator.requestMIDIAccess) {
      try {
        const midiAccess = await navigator.requestMIDIAccess({ sysex: false });
        midiAccessRef.current = midiAccess;
        addDebugLog('✅ 成功取得 midiAccess 物件！');

        updateDeviceList(midiAccess, 'Initial Scan');
        setMidiStatus('scanned');

        midiAccess.onstatechange = (e) => {
          addDebugLog(`🔄 收到 onstatechange 事件`);
          updateDeviceList(midiAccess, 'State Change Event');
        };
      } catch (err) {
        addDebugLog(`❌ 請求權限被拒絕 (catch error): ${err.message || String(err)}`);
        setMidiStatus('error');
        setMidiErrorDetail(err.message || err.name || String(err));
      }
    } else {
      addDebugLog(`❌ 瀏覽器沒有 navigator.requestMIDIAccess API`);
      setMidiStatus('error');
      setMidiErrorDetail('API 不存在 (navigator.requestMIDIAccess is undefined)');
    }
  };

  const connectToDevice = async (inputId) => {
    addDebugLog(`點選連接設備: ${inputId}`);
    const device = availableMidiInputs.find(d => d.id === inputId);
    if (device && device.port) {
      try {
        availableMidiInputs.forEach(d => { 
          if(d.port) {
            d.port.onmidimessage = null; 
          }
        });

        if (typeof device.port.open === 'function') {
            addDebugLog('呼叫 device.port.open()...');
            await device.port.open();
        }

        device.port.onmidimessage = handleMIDIMessage;
        if (typeof device.port.addEventListener === 'function') {
           device.port.addEventListener('midimessage', handleMIDIMessage);
        }

        setSelectedMidiId(inputId);
        setMidiStatus('connected');
        addDebugLog(`✅ 設備事件綁定並開啟完成！`);
      } catch (err) {
        addDebugLog(`❌ 連接設備失敗: ${err.message}`);
      }
    }
  };

  const cleanupInputs = useCallback(() => {
    if (micFrameRef.current) cancelAnimationFrame(micFrameRef.current);
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (testTimeoutRef.current) clearTimeout(testTimeoutRef.current);
    if (midiBufferTimeoutRef.current) clearTimeout(midiBufferTimeoutRef.current);
    midiCurrentNotesRef.current.clear();
    setDetectedPitch(null);
  }, []);

  // ==========================================
  // 遊戲主要邏輯
  // ==========================================
  const generatePool = useCallback(() => {
    return ALL_NOTES.filter(note => {
      const matchClef = (settings.clefTreble && note.clef === 'treble') || (settings.clefBass && note.clef === 'bass');
      const matchRange = (settings.rangeBasic && note.range === 'basic') || 
                         (settings.rangeUp && note.range === 'up') || 
                         (settings.rangeDown && note.range === 'down');
      return matchClef && matchRange;
    });
  }, [settings]);

  const getNextQueueItem = useCallback((currentPool, lastNoteId) => {
    let nextIdx;
    do { nextIdx = Math.floor(Math.random() * currentPool.length); } while (currentPool.length > 1 && currentPool[nextIdx].id === lastNoteId);
    return { uId: Math.random().toString(36).substr(2, 9), note: currentPool[nextIdx] };
  }, []);

  const startCountdown = () => {
    const newPool = generatePool();
    if (newPool.length === 0) {
      alert("請至少選擇一種譜號與一個音域範圍喔！");
      return;
    }
    if (settings.inputMode === 'midi' && midiStatus !== 'connected') {
      alert("您選擇了 MIDI 模式但尚未連接設備，請先掃描並點選您的鋼琴喔！");
      return;
    }
    initAudio();
    if (settings.inputMode === 'mic') startMicAndListen(); 

    setPool(newPool);
    setScore(0);
    setCombo(0);
    setQuestionCount(1);
    setStats({});
    
    const QUEUE_SIZE = settings.gameMode === 'single' ? 1 : 8;
    let initialQueue = [];
    let lastId = null;
    for (let i = 0; i < QUEUE_SIZE; i++) {
      let qItem = getNextQueueItem(newPool, lastId);
      initialQueue.push(qItem);
      lastId = qItem.note.id;
    }
    setQueue(initialQueue);
    setGameState('countdown');
  };

  useEffect(() => {
    if (gameState === 'countdown') {
      const sequence = [3, 2, 1, '開始!'];
      let step = 0;
      setCountdownTick(sequence[step]);
      const timer = setInterval(() => {
        step++;
        if (step < sequence.length) {
          setCountdownTick(sequence[step]);
        } else {
          clearInterval(timer);
          setGameState('playing');
          setIsWaiting(false);
          setFeedback(null);
          setNoteStartTime(Date.now());
        }
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  const advanceToNext = useCallback(() => {
    const isGameOver = settings.questions > 0 && questionCount >= settings.questions;
    if (isGameOver) {
      setGameState('end');
      cleanupInputs();
    } else {
      setQueue(prev => {
        const lastId = prev[prev.length - 1].note.id;
        return [...prev.slice(1), getNextQueueItem(pool, lastId)];
      });
      setIsWaiting(false);
      setFeedback(null);
      setNoteStartTime(Date.now());
      setQuestionCount(c => c + 1);
    }
  }, [settings.questions, questionCount, pool, getNextQueueItem, cleanupInputs]);

  const handleTimeout = useCallback(() => {
    setIsWaiting(true);
    const currentNote = queue[0].note;
    setStats(prev => {
      const noteStats = prev[currentNote.id] || { errors: 0, totalTime: 0, correctCount: 0, attempts: 0 };
      return { ...prev, [currentNote.id]: { ...noteStats, attempts: noteStats.attempts + 1, errors: noteStats.errors + 1, totalTime: noteStats.totalTime + TIME_LIMIT } };
    });
    if (settings.inputMode === 'virtual') playTone(150, 'sawtooth', 0.3); 
    setCombo(0);
    setFeedback({ type: 'wrong', text: `超時！是 ${currentNote.name}` });
    setTimeout(() => advanceToNext(), 1200); 
  }, [queue, advanceToNext, settings.inputMode]);

  useEffect(() => {
    if (gameState === 'playing' && !isWaiting && queue.length > 0) {
      const timeElapsed = Date.now() - noteStartTime;
      const remainingTime = TIME_LIMIT - timeElapsed;
      if (remainingTime <= 0) handleTimeout();
      else {
        const timer = setTimeout(handleTimeout, remainingTime);
        return () => clearTimeout(timer); 
      }
    }
  }, [gameState, isWaiting, queue, noteStartTime, handleTimeout]);

  // 🚨 核心判斷邏輯更新 🚨
  // input 可以是一個字串 (虛擬/麥克風: 'C')，或是一個陣列 (MIDI 模式: ['C4', 'D4'])
  const handleGuess = useCallback((input, isFromMidi = false) => {
    // 搶答機制：如果正在 waiting，但來源是 MIDI，我們允許搶答並提早推進
    // 但如果是普通點擊，還是擋住
    if (isWaitingRef.current && !isFromMidi) return;
    if (queue.length === 0) return;
    
    setIsWaiting(true);
    const currentItem = queue[0];
    const currentNote = currentItem.note;
    const timeTaken = Math.min(Date.now() - noteStartTime, TIME_LIMIT);
    
    let isCorrect = false;

    if (isFromMidi) {
        // MIDI 嚴格判定：必須包含正確音符，且不能包含錯誤音符 (長度必須是 1)
        const targetIdentifier = `${currentNote.letter}${currentNote.octave}`;
        const inputNotes = input; // ['C4', 'D4'] 陣列
        
        if (inputNotes.length === 1 && inputNotes[0] === targetIdentifier) {
            isCorrect = true;
        } else {
            isCorrect = false;
        }
    } else {
        // 虛擬鍵盤/麥克風寬鬆判定：只比對字母
        isCorrect = input === currentNote.letter;
    }

    if (settings.inputMode !== 'virtual' && !isFromMidi && !isCorrect) {
      setIsWaiting(false); 
      return; 
    }

    setStats(prev => {
      const noteStats = prev[currentNote.id] || { errors: 0, totalTime: 0, correctCount: 0, attempts: 0 };
      return {
        ...prev,
        [currentNote.id]: {
          ...noteStats,
          attempts: noteStats.attempts + 1,
          errors: isCorrect ? noteStats.errors : noteStats.errors + 1,
          totalTime: isCorrect ? noteStats.totalTime + timeTaken : noteStats.totalTime,
          correctCount: isCorrect ? noteStats.correctCount + 1 : noteStats.correctCount
        }
      };
    });

    if (isCorrect) {
      if (settings.inputMode === 'virtual') playTone(currentNote.freq);
      const newCombo = combo + 1;
      setCombo(newCombo);
      let points = timeTaken <= 1000 ? 20 : timeTaken <= 2000 ? 10 : 5;
      let fbText = timeTaken <= 1000 ? "Perfect! ✨ +20" : timeTaken <= 2000 ? "Great! 👍 +10" : "Good! +5";
      let fbType = timeTaken <= 1000 ? "perfect" : "correct";
      
      setScore(s => s + points);
      setFeedback({ type: fbType, text: fbText });
      
      // 🚨 縮短過場時間：原本 400ms，現在縮短至 150ms 讓手感更順
      setTimeout(() => advanceToNext(), 150); 
    } else {
      if (settings.inputMode === 'virtual') playTone(150, 'sawtooth', 0.3);
      setCombo(0);
      
      // 如果是 MIDI 模式多按了，給出特定提示
      let errorMsg = `哎呀！正確是 ${currentNote.name}`;
      if (isFromMidi && input.length > 1) {
          errorMsg = `請不要一次按多個鍵！`;
      } else if (isFromMidi) {
          errorMsg = `彈錯了，是 ${currentNote.letter}${currentNote.octave}`;
      }

      setFeedback({ type: 'wrong', text: errorMsg });
      setTimeout(() => advanceToNext(), 1200);
    }
  }, [queue, noteStartTime, combo, settings.inputMode, advanceToNext]);

  useEffect(() => { handleGuessRef.current = handleGuess; }, [handleGuess]);

  const getThemeClasses = () => {
    if (gameState !== 'playing') return 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50';
    if (combo >= 30) return 'bg-gradient-to-br from-red-200 via-yellow-200 to-green-200 animate-pulse transition-all duration-1000';
    if (combo >= 20) return 'bg-gradient-to-br from-indigo-900 via-purple-800 to-blue-900 transition-all duration-500';
    if (combo >= 10) return 'bg-gradient-to-br from-orange-100 via-red-50 to-yellow-100 transition-all duration-500';
    return 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 transition-all duration-500';
  };

  const RenderStaffSingle = ({ note, scale = 0.6 }) => {
    if (!note) return null;
    const isTreble = note.clef === 'treble';
    const vBox = isTreble ? "0 0 300 140" : "0 120 300 140";
    return (
      <svg viewBox={vBox} className="w-full h-full overflow-visible" style={{ transform: `scale(${scale})` }}>
        {[20, 40, 60, 80, 100].map(y => <line key={`tl-${y}`} x1="10" y1={y} x2="290" y2={y} stroke="#cbd5e1" strokeWidth="2" />)}
        {[140, 160, 180, 200, 220].map(y => <line key={`bl-${y}`} x1="10" y1={y} x2="290" y2={y} stroke="#cbd5e1" strokeWidth="2" />)}
        {isTreble && <text x="50" y="80" fontSize="85" fontFamily="serif" textAnchor="middle" dominantBaseline="central" fill="#64748b" className="opacity-80">{'\uD834\uDD1E'}</text>}
        {!isTreble && <text x="50" y="160" fontSize="75" fontFamily="serif" textAnchor="middle" dominantBaseline="central" fill="#64748b" className="opacity-80">{'\uD834\uDD22'}</text>}
        {isTreble && note.y >= 120 && <line x1="125" y1="120" x2="175" y2="120" stroke="#475569" strokeWidth="3" />}
        {isTreble && note.y >= 140 && <line x1="125" y1="140" x2="175" y2="140" stroke="#475569" strokeWidth="3" />}
        {isTreble && note.y <= 0 && <line x1="125" y1="0" x2="175" y2="0" stroke="#475569" strokeWidth="3" />}
        {isTreble && note.y <= -20 && <line x1="125" y1="-20" x2="175" y2="-20" stroke="#475569" strokeWidth="3" />}
        {!isTreble && note.y <= 120 && <line x1="125" y1="120" x2="175" y2="120" stroke="#475569" strokeWidth="3" />}
        {!isTreble && note.y <= 100 && <line x1="125" y1="100" x2="175" y2="100" stroke="#475569" strokeWidth="3" />}
        {!isTreble && note.y >= 240 && <line x1="125" y1="240" x2="175" y2="240" stroke="#475569" strokeWidth="3" />}
        {!isTreble && note.y >= 260 && <line x1="125" y1="260" x2="175" y2="260" stroke="#475569" strokeWidth="3" />}
        <ellipse cx="150" cy={note.y} rx="13" ry="9" fill="#1e293b" transform={`rotate(-15 150 ${note.y})`} />
        {note.y <= 120 ? <line x1="138" y1={note.y + 2} x2="138" y2={note.y + 45} stroke="#1e293b" strokeWidth="2.5" /> : <line x1="162" y1={note.y - 2} x2="162" y2={note.y - 45} stroke="#1e293b" strokeWidth="2.5" />}
      </svg>
    );
  };

  // ==========================================
  // 畫面 1: 設定大廳
  // ==========================================
  if (gameState === 'settings') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex flex-col items-center justify-center p-4 font-sans text-gray-800">
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl max-w-md w-full border-4 border-white">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-purple-100 p-4 rounded-full mb-2 shadow-sm">
              <Music size={40} className="text-purple-600" />
            </div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
              視譜大師模擬器1.6
            </h1>
          </div>

          <div className="space-y-4">
            
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <h2 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><Layers size={18}/> 遊戲模式</h2>
              <div className="flex gap-2 flex-col sm:flex-row">
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-200 flex-1 hover:bg-blue-50 transition-colors">
                  <input type="radio" checked={settings.gameMode === 'single'} onChange={() => setSettings({...settings, gameMode: 'single'})} className="w-5 h-5 text-blue-500 focus:ring-blue-400" />
                  <span className="font-medium">單音模式</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-200 flex-1 hover:bg-blue-50 transition-colors">
                  <input type="radio" checked={settings.gameMode === 'sequence'} onChange={() => setSettings({...settings, gameMode: 'sequence'})} className="w-5 h-5 text-blue-500 focus:ring-blue-400" />
                  <span className="font-medium">多音序列</span>
                </label>
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 transition-all duration-300">
              <h2 className="font-bold text-purple-800 mb-3 flex items-center gap-2"><BluetoothConnected size={18}/> 輸入方式</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer bg-white px-2 py-3 rounded-xl shadow-sm border border-purple-200 hover:bg-purple-100 transition-colors">
                  <input type="radio" checked={settings.inputMode === 'virtual'} onChange={() => { setSettings({...settings, inputMode: 'virtual'}); setMidiStatus('idle'); }} className="sr-only" />
                  <Keyboard size={24} className={settings.inputMode === 'virtual' ? 'text-purple-600' : 'text-gray-400'} />
                  <span className={`text-sm font-bold ${settings.inputMode === 'virtual' ? 'text-purple-700' : 'text-gray-500'}`}>虛擬按鍵</span>
                </label>
                
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer bg-white px-2 py-3 rounded-xl shadow-sm border border-purple-200 hover:bg-purple-100 transition-colors">
                  <input type="radio" checked={settings.inputMode === 'mic'} onChange={() => { setSettings({...settings, inputMode: 'mic'}); setMidiStatus('idle'); }} className="sr-only" />
                  <Mic size={24} className={settings.inputMode === 'mic' ? 'text-purple-600' : 'text-gray-400'} />
                  <span className={`text-sm font-bold ${settings.inputMode === 'mic' ? 'text-purple-700' : 'text-gray-500'}`}>麥克風收音</span>
                </label>
                
                <label className="flex flex-col items-center justify-center gap-2 cursor-pointer bg-white px-2 py-3 rounded-xl shadow-sm border border-purple-200 hover:bg-purple-100 transition-colors relative overflow-hidden">
                  <input 
                    type="radio" checked={settings.inputMode === 'midi'} 
                    onChange={() => { setSettings({...settings, inputMode: 'midi'}); if(midiStatus==='idle') scanMIDIDevices(); }} 
                    className="sr-only" 
                  />
                  <BluetoothConnected size={24} className={`relative z-10 ${settings.inputMode === 'midi' ? 'text-purple-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-bold relative z-10 ${settings.inputMode === 'midi' ? 'text-purple-700' : 'text-gray-500'}`}>MIDI 設備</span>
                </label>
              </div>

              {settings.inputMode === 'midi' && (
                <div className="mt-4 bg-white p-4 rounded-xl border border-purple-200 flex flex-col items-center relative shadow-inner">
                  {midiStatus === 'idle' ? (
                     <button onClick={scanMIDIDevices} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-400 transition-colors shadow-md">
                       <RefreshCw size={18} /> 掃描系統 MIDI 設備
                     </button>
                  ) : midiStatus === 'scanning' ? (
                     <span className="text-purple-600 font-bold animate-pulse py-2">正在請求權限並掃描中...</span>
                  ) : midiStatus === 'error' ? (
                     <div className="mt-2 text-left w-full bg-red-50 p-4 rounded-xl border-2 border-red-200 shadow-sm">
                       <span className="text-red-700 font-bold text-lg flex items-center gap-2 mb-2">
                         <AlertTriangle size={20}/> 系統拒絕了 MIDI 權限
                       </span>
                       <p className="text-sm text-red-800 font-medium mb-2">錯誤原因如下：</p>
                       <div className="bg-white p-3 rounded-lg border border-red-100 font-mono text-sm text-red-600 break-all shadow-inner">
                         {midiErrorDetail || "未知錯誤 (API 可能被阻擋)"}
                       </div>
                       
                       <button onClick={scanMIDIDevices} className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200 transition-colors">
                         <RefreshCw size={16} /> 再試一次
                       </button>
                     </div>
                  ) : (
                     <div className="w-full">
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-gray-500 uppercase">請選擇您的設備：</span>
                           <button onClick={scanMIDIDevices} className="text-xs text-indigo-500 hover:text-indigo-700 font-bold flex items-center gap-1">
                              <RefreshCw size={12} /> 重新掃描
                           </button>
                        </div>
                        
                        {availableMidiInputs.length > 0 ? (
                           <div className="space-y-2 mb-4">
                              {availableMidiInputs.map(device => (
                                 <button 
                                    key={device.id} onClick={() => connectToDevice(device.id)}
                                    className={`w-full text-left px-4 py-3 rounded-xl border-2 font-bold transition-all ${selectedMidiId === device.id ? 'bg-green-50 border-green-400 text-green-700' : 'bg-white border-gray-200 text-gray-700 hover:border-purple-300'}`}
                                 >
                                    <div className="flex justify-between items-center">
                                       <span className="truncate">{device.name}</span>
                                       {selectedMidiId === device.id && <CheckCircle2 size={18} className="text-green-500" />}
                                    </div>
                                 </button>
                              ))}
                           </div>
                        ) : (
                           <div className="text-center py-4 bg-orange-50 border border-orange-100 rounded-xl mb-4">
                              <span className="text-orange-600 font-bold text-sm block mb-1">成功取得權限，但抓取到 0 個設備。</span>
                              <span className="text-gray-500 text-xs">請檢查您的藍芽 MIDI 是否已在 iOS 系統或其他 App 連線被占用。</span>
                           </div>
                        )}

                        {selectedMidiId && (
                           <div className="flex flex-col items-center w-full border-t border-gray-100 pt-4">
                             <span className="text-green-600 font-bold text-sm mb-2 flex items-center gap-1"><CheckCircle2 size={16}/> 設備已專屬連線</span>
                             <div className="w-full bg-gray-50 border border-purple-100 rounded-lg py-3 flex items-center justify-center min-h-[64px] transition-colors duration-100">
                               {midiTestNote ? (
                                 <span className="text-4xl font-black text-purple-600 drop-shadow-sm animate-bounce">{midiTestNote}</span>
                               ) : <span className="text-gray-400 font-medium text-sm">試著在您的鋼琴上按下任意鍵...</span>}
                             </div>
                           </div>
                        )}
                     </div>
                  )}

                  <div className="w-full mt-4 border-t border-purple-100 pt-4">
                    <button 
                      onClick={() => setShowDebug(!showDebug)}
                      className="w-full flex items-center justify-center gap-1 text-xs font-bold text-gray-500 hover:text-purple-600 transition-colors"
                    >
                      <Bug size={14} /> {showDebug ? '隱藏除錯面板' : '顯示底層 Log'}
                    </button>
                    
                    {showDebug && (
                      <div className="mt-2 bg-gray-900 text-green-400 p-3 rounded-lg w-full text-[10px] sm:text-xs font-mono overflow-auto max-h-[200px] text-left shadow-inner border border-gray-800">
                        {debugLog ? (
                           <pre className="whitespace-pre-wrap leading-tight">{debugLog}</pre>
                        ) : (
                           <span className="text-gray-500">無日誌，請點擊重新掃描...</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <h2 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><Settings size={18}/> 選擇譜號</h2>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex-1 hover:bg-blue-50 transition-colors">
                  <input type="checkbox" checked={settings.clefTreble} onChange={e => setSettings({...settings, clefTreble: e.target.checked})} className="w-5 h-5 text-blue-500 rounded focus:ring-blue-400" />
                  <span className="font-medium">高音譜 𝄞</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex-1 hover:bg-blue-50 transition-colors">
                  <input type="checkbox" checked={settings.clefBass} onChange={e => setSettings({...settings, clefBass: e.target.checked})} className="w-5 h-5 text-blue-500 rounded focus:ring-blue-400" />
                  <span className="font-medium">低音譜 𝄢</span>
                </label>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <h2 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><BarChart3 size={18}/> 選擇範圍</h2>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-purple-50 transition-colors">
                  <input type="checkbox" checked={settings.rangeBasic} onChange={e => setSettings({...settings, rangeBasic: e.target.checked})} className="w-5 h-5 text-purple-500 rounded focus:ring-purple-400" />
                  <span className="font-medium">基本範圍 (五線內)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-purple-50 transition-colors">
                  <input type="checkbox" checked={settings.rangeUp} onChange={e => setSettings({...settings, rangeUp: e.target.checked})} className="w-5 h-5 text-purple-500 rounded focus:ring-purple-400" />
                  <span className="font-medium">往上延伸 (上加線)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-purple-50 transition-colors">
                  <input type="checkbox" checked={settings.rangeDown} onChange={e => setSettings({...settings, rangeDown: e.target.checked})} className="w-5 h-5 text-purple-500 rounded focus:ring-purple-400" />
                  <span className="font-medium">往下延伸 (下加線)</span>
                </label>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <h2 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><Clock size={18}/> 挑戰題數</h2>
              <div className="flex gap-2 flex-wrap">
                {[10, 20, 30, 0].map(num => (
                  <button 
                    key={num} onClick={() => setSettings({...settings, questions: num})}
                    className={`flex-1 min-w-[70px] py-2 rounded-xl font-bold transition-colors border ${settings.questions === num ? 'bg-pink-500 text-white border-pink-600 shadow-md' : 'bg-white text-gray-600 border-gray-200 hover:bg-pink-50'}`}
                  >
                    {num === 0 ? '無盡' : `${num} 題`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button onClick={startCountdown} className="mt-6 w-full group relative inline-flex items-center justify-center gap-2 px-8 py-4 font-bold text-white bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl text-xl hover:from-blue-400 hover:to-purple-400 shadow-lg shadow-purple-500/30 transform transition-all active:scale-95">
            <Play fill="currentColor" size={24} /><span>準備開始</span>
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-purple-900 flex items-center justify-center">
        <div key={countdownTick} className="animate-bounce text-8xl md:text-9xl font-black text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
          {countdownTick}
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    const staffMode = settings.clefTreble && settings.clefBass ? 'grand' : settings.clefTreble ? 'treble' : 'bass';
    const isSingleMode = settings.gameMode === 'single';
    const SVG_WIDTH = isSingleMode ? 450 : 760; 
    const viewBox = staffMode === 'grand' ? `0 -40 ${SVG_WIDTH} 320` : staffMode === 'bass' ? `0 80 ${SVG_WIDTH} 200` : `0 -40 ${SVG_WIDTH} 200`;
    const staffColor = combo >= 20 ? "#64748b" : "#cbd5e1";

    return (
      <div className={`min-h-screen flex flex-col items-center p-4 sm:p-6 font-sans select-none touch-manipulation relative overflow-hidden ${getThemeClasses()}`}>
        {settings.inputMode !== 'virtual' && (
          <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-30 pointer-events-none">
            <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border-2 border-purple-200 flex items-center gap-3">
              {settings.inputMode === 'mic' ? <Mic className={`text-purple-500 ${detectedPitch ? 'animate-pulse' : ''}`} size={24} /> : <BluetoothConnected className={`text-purple-500 ${detectedPitch === '已連接!' ? 'animate-pulse' : ''}`} size={24} />}
              <div className="flex flex-col">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{settings.inputMode === 'mic' ? '麥克風收音中' : 'MIDI 連線狀態'}</span>
                <span className="font-black text-purple-700 text-xl leading-none">{detectedPitch ? detectedPitch : <span className="opacity-30">...</span>}</span>
              </div>
            </div>
          </div>
        )}
        {combo >= 20 && (
           <div className="absolute inset-0 pointer-events-none opacity-50">
             {[...Array(15)].map((_, i) => <Star key={i} className={`absolute text-yellow-300 animate-pulse`} size={Math.random()*20 + 10} style={{ top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDelay: `${Math.random()*2}s` }} fill="currentColor" />)}
           </div>
        )}

        <div className={`w-full max-w-2xl flex justify-between items-center rounded-2xl p-4 shadow-sm mb-4 border transition-colors ${combo >= 20 ? 'bg-indigo-950/50 border-indigo-500 text-white' : 'bg-white/90 border-purple-100 backdrop-blur-sm'} ${settings.inputMode !== 'virtual' ? 'mt-16 sm:mt-0' : ''}`}>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { setGameState('end'); cleanupInputs(); }}
              className="flex items-center gap-1 px-3 py-2 sm:px-4 sm:py-2 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 transition-colors shadow-sm active:scale-95"
            >
              <XCircle size={18} />
              <span className="hidden sm:inline">結束</span>
            </button>
            <div className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${combo >= 20 ? 'bg-indigo-900/50 text-yellow-400' : 'bg-yellow-50 text-yellow-600'}`}>
              <Trophy size={20} className={combo >= 20 ? 'text-yellow-400' : 'text-yellow-500'} />
              <span className="text-lg">分數: {score}</span>
            </div>
          </div>
          {settings.questions > 0 && <div className="font-bold opacity-70 hidden sm:block">{questionCount} / {settings.questions}</div>}
          <div className={`flex items-center gap-1 font-bold text-lg transition-all ${combo >= 30 ? 'text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-400 to-green-400 animate-pulse scale-110' : combo >= 20 ? 'text-yellow-300 scale-110' : combo >= 10 ? 'text-orange-500 drop-shadow-md scale-105' : 'text-gray-400'}`}>
            <Star size={20} fill={combo > 0 ? "currentColor" : "none"} className={combo >= 10 ? 'animate-bounce' : ''} />
            <span>Combo x{combo}</span>
          </div>
        </div>

        <div className={`w-full max-w-2xl rounded-3xl shadow-xl overflow-hidden mb-2 relative border-b-4 transition-all duration-300 ${combo >= 20 ? 'bg-slate-800 border-slate-900' : 'bg-white border-gray-100'}`}>
          <div className="absolute top-2 left-0 right-0 flex justify-center pointer-events-none z-20">
            {feedback && (
              <div className={`px-4 py-1.5 rounded-full font-black text-sm md:text-lg flex items-center gap-2 shadow-lg transform transition-all animate-bounce ${feedback.type === 'perfect' ? 'bg-yellow-300 text-yellow-800 border-2 border-yellow-400 scale-110' : feedback.type === 'correct' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {feedback.type === 'wrong' ? <XCircle size={20} /> : <CheckCircle2 size={20} />}
                {feedback.text}
              </div>
            )}
          </div>
          <div className="p-4 md:p-8 flex justify-center items-center relative h-56 md:h-72">
            <svg viewBox={viewBox} className="w-full h-full overflow-visible">
              {(staffMode === 'grand' || staffMode === 'treble') && [20, 40, 60, 80, 100].map(y => <line key={`tline-${y}`} x1="10" y1={y} x2={SVG_WIDTH - 20} y2={y} stroke={staffColor} strokeWidth="2" />)}
              {(staffMode === 'grand' || staffMode === 'bass') && [140, 160, 180, 200, 220].map(y => <line key={`bline-${y}`} x1="10" y1={y} x2={SVG_WIDTH - 20} y2={y} stroke={staffColor} strokeWidth="2" />)}
              {(staffMode === 'grand' || staffMode === 'treble') && <text x="50" y="80" fontSize="85" fontFamily="serif" textAnchor="middle" dominantBaseline="central" fill={staffColor} className="opacity-80">{'\uD834\uDD1E'}</text>}
              {(staffMode === 'grand' || staffMode === 'bass') && <text x="50" y="160" fontSize="75" fontFamily="serif" textAnchor="middle" dominantBaseline="central" fill={staffColor} className="opacity-80">{'\uD834\uDD22'}</text>}
              {staffMode === 'grand' && <path d="M 25,20 C 5,20 5,70 15,115 C 20,120 20,120 5,120 C 20,120 20,120 15,125 C 5,170 5,220 25,220 C 10,220 10,170 0,120 C 10,70 10,20 25,20 Z" fill={staffColor} className="opacity-80" />}
              {queue.map((qItem, index) => {
                const note = qItem.note;
                const isCurrent = index === 0;
                const targetX = isSingleMode ? 225 : 140 + (index * 80);
                let noteFill = combo >= 20 ? '#e2e8f0' : '#1e293b';
                let opacity = isCurrent ? 1 : Math.max(0.1, 0.85 - index * 0.1); 
                if (isCurrent && feedback?.type === 'wrong') noteFill = '#ef4444';
                if (isCurrent && feedback?.type !== 'wrong' && feedback) noteFill = '#22c55e';
                return (
                  <g key={qItem.uId} style={{ transform: `translateX(${targetX}px)`, transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)', opacity: opacity }}>
                    {note.clef === 'treble' && note.y >= 120 && <line x1="-25" y1="120" x2="25" y2="120" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'treble' && note.y >= 140 && <line x1="-25" y1="140" x2="25" y2="140" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'treble' && note.y <= 0 && <line x1="-25" y1="0" x2="25" y2="0" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'treble' && note.y <= -20 && <line x1="-25" y1="-20" x2="25" y2="-20" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'bass' && note.y <= 120 && <line x1="-25" y1="120" x2="25" y2="120" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'bass' && note.y <= 100 && <line x1="-25" y1="100" x2="25" y2="100" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'bass' && note.y >= 240 && <line x1="-25" y1="240" x2="25" y2="240" stroke="#475569" strokeWidth="3" />}
                    {note.clef === 'bass' && note.y >= 260 && <line x1="-25" y1="260" x2="25" y2="260" stroke="#475569" strokeWidth="3" />}
                    <ellipse cx="0" cy={note.y} rx="13" ry="9" fill={noteFill} transform={`rotate(-15 0 ${note.y})`} />
                    {note.y <= 120 ? <line x1="-12" y1={note.y + 2} x2="-12" y2={note.y + 45} stroke={noteFill} strokeWidth="2.5" /> : <line x1="12" y1={note.y - 2} x2="12" y2={note.y - 45} stroke={noteFill} strokeWidth="2.5" />}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <TimerBar startTime={noteStartTime} isWaiting={isWaiting} />

        <div className={`w-full max-w-2xl mt-auto pb-2 relative z-10 transition-opacity ${settings.inputMode !== 'virtual' ? 'opacity-50' : 'opacity-100'}`}>
          <div className="flex justify-center gap-2 md:gap-4 flex-wrap px-1">
            {BUTTONS.map((btn) => (
              <button
                key={btn.letter} disabled={isWaiting} onClick={() => handleGuess(btn.letter)}
                className={`w-[13%] sm:w-20 sm:h-28 md:w-24 md:h-32 h-20 rounded-xl sm:rounded-2xl flex flex-col items-center justify-end pb-2 sm:pb-4 font-bold transition-all duration-100 border-b-4 border-opacity-50 ${btn.color} ${btn.shadow} text-white ${(!isWaiting ? 'active:translate-y-1 active:border-b-0 cursor-pointer hover:brightness-110' : 'opacity-70 cursor-not-allowed')}`}
                style={btn.letter === 'E' ? { color: '#713f12' } : {}}
              >
                <span className="text-xl sm:text-3xl mb-1 drop-shadow-sm">{btn.name}</span>
                <span className="text-[10px] sm:text-sm font-black tracking-widest opacity-80 uppercase hidden sm:block">{btn.letter}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'end') {
    const statsArray = Object.entries(stats).map(([noteId, data]) => {
      const noteObj = ALL_NOTES.find(n => n.id === noteId);
      const avgTime = data.correctCount > 0 ? (data.totalTime / data.correctCount / 1000).toFixed(1) : 0;
      const errorRate = data.attempts > 0 ? (data.errors / data.attempts) : 0;
      return { noteObj, ...data, avgTime, errorRate };
    });
    const topErrors = [...statsArray].filter(s => s.errors > 0).sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors).slice(0, 5);
    const topSlowest = [...statsArray].filter(s => s.correctCount > 0).sort((a, b) => b.avgTime - a.avgTime).slice(0, 5);
    const inputLabels = { 'virtual': '按鍵輸入', 'mic': '麥克風收音', 'midi': 'MIDI 連線' };

    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-100 flex flex-col items-center p-4 py-8 font-sans text-gray-800 overflow-y-auto">
        <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-8 text-center text-white relative">
            <Trophy size={60} className="mx-auto mb-4 text-yellow-300 drop-shadow-md" />
            <h1 className="text-4xl font-black mb-2">挑戰完成！</h1>
            <div className="flex items-center justify-center gap-4 text-xl font-medium opacity-90">
              <p>總得分: {score}</p>
              <p className="bg-white/20 px-3 py-1 rounded-lg text-sm flex items-center gap-1">
                {settings.inputMode === 'mic' && <Mic size={16}/>}{settings.inputMode === 'midi' && <BluetoothConnected size={16}/>}{settings.inputMode === 'virtual' && <Keyboard size={16}/>}{inputLabels[settings.inputMode]}
              </p>
            </div>
          </div>
          <div className="p-6 md:p-8">
            <h2 className="text-2xl font-bold text-center text-gray-700 mb-8 border-b-2 pb-4">📊 弱點分析報告</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
                <h3 className="text-lg font-bold text-red-600 flex items-center gap-2 mb-4"><AlertTriangle size={20} /> 最常失誤的音符</h3>
                {topErrors.length > 0 ? (
                  <div className="space-y-3">
                    {topErrors.map((stat, idx) => (
                      <div key={`err-${idx}`} className="flex items-center bg-white p-2 rounded-xl shadow-sm">
                        <div className="w-16 h-16 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0 border flex items-center justify-center">
                          <RenderStaffSingle note={stat.noteObj} scale={0.7} />
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="font-bold text-gray-800">{stat.noteObj.name} ({stat.noteObj.letter})</p>
                          <p className="text-sm text-gray-500 text-red-500 font-medium">錯誤/超時 {stat.errors} 次</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-center py-8 text-gray-400 font-medium">太厲害了！完全沒有失誤！🎉</div>}
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <h3 className="text-lg font-bold text-orange-600 flex items-center gap-2 mb-4"><Clock size={20} /> 尋找最久的音符</h3>
                {topSlowest.length > 0 ? (
                  <div className="space-y-3">
                    {topSlowest.map((stat, idx) => (
                      <div key={`slow-${idx}`} className="flex items-center bg-white p-2 rounded-xl shadow-sm">
                        <div className="w-16 h-16 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0 border flex items-center justify-center">
                          <RenderStaffSingle note={stat.noteObj} scale={0.7} />
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="font-bold text-gray-800">{stat.noteObj.name} ({stat.noteObj.letter})</p>
                          <p className="text-sm text-gray-500 text-orange-500 font-medium">平均 {stat.avgTime} 秒</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-center py-8 text-gray-400 font-medium">資料不足</div>}
              </div>
            </div>
            <div className="mt-10 text-center">
              <button onClick={() => setGameState('settings')} className="inline-flex items-center gap-2 px-8 py-4 font-bold text-purple-600 bg-purple-100 rounded-full text-lg hover:bg-purple-200 transition-colors">
                <RotateCcw size={20} />回到設定重新挑戰
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return null;
}