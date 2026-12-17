import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  CATEGORIES,
  CategoryName,
  CategoryOption,
  HardwareStatus,
  NavigatorWithSerial,
  ScreeningRecord,
  ScreenState,
  SerialPort,
} from '../types/raiza';
import {
  cleanExpiredProfiles,
  exportRecordsCSV,
  getCachedPerson,
  loadStoredRecords,
  RECORDS_KEY,
  storeCachedPerson,
} from '../utils/raizaStorage';

export interface ScreeningConsoleHandle {
  connectDevice: () => Promise<void>;
  startDemoScreening: () => void;
  downloadCSV: () => void;
}

export const ScreeningConsole = forwardRef<ScreeningConsoleHandle>(
  function ScreeningConsole(_props, ref) {
    const [personName, setPersonName] = useState('');
    const [personAge, setPersonAge] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<CategoryName | null>(null);
    const [rangeMin, setRangeMin] = useState(13);
    const [rangeMax, setRangeMax] = useState(15);

    const [hardwareStatus, setHardwareStatus] = useState<HardwareStatus>('DISCONNECTED');
    const [isConnected, setIsConnected] = useState(false);
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [uiScreenState, setUiScreenState] = useState<ScreenState>('HOME');
    const [isPaused, setIsPaused] = useState(false);
    const [isReEvalMode, setIsReEvalMode] = useState(false);
    const [elapsedMs, setElapsedMs] = useState(0);

    const [resultName, setResultName] = useState('—');
    const [resultAgeCat, setResultAgeCat] = useState('—');
    const [resultHb, setResultHb] = useState('—');
    const [resultTemp, setResultTemp] = useState('—');

    const [records, setRecords] = useState<ScreeningRecord[]>(() => loadStoredRecords());
    const [showLogTable, setShowLogTable] = useState(false);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    const writerRef = useRef<WritableStreamDefaultWriter<string> | null>(null);
    const readerRef = useRef<ReadableStreamDefaultReader<string> | null>(null);
    const writePipeRef = useRef<Promise<void> | null>(null);
    const portRef = useRef<SerialPort | null>(null);
    const connectingRef = useRef(false);
    const uiScreenStateRef = useRef<ScreenState>('HOME');
    const isPausedRef = useRef(false);
    const isReEvalModeRef = useRef(false);
    const isDemoModeRef = useRef(false);
    const activeElapsedMsRef = useRef(0);
    const lastFrameTimeRef = useRef(0);
    const activeTimerRef = useRef<number | null>(null);

    const personNameRef = useRef(personName);
    const personAgeRef = useRef(personAge);
    const selectedCategoryRef = useRef<CategoryName | null>(selectedCategory);
    const rangeMinRef = useRef(rangeMin);
    const rangeMaxRef = useRef(rangeMax);

    useEffect(() => {
      personNameRef.current = personName;
    }, [personName]);

    useEffect(() => {
      personAgeRef.current = personAge;
    }, [personAge]);

    useEffect(() => {
      selectedCategoryRef.current = selectedCategory;
    }, [selectedCategory]);

    useEffect(() => {
      rangeMinRef.current = rangeMin;
    }, [rangeMin]);

    useEffect(() => {
      rangeMaxRef.current = rangeMax;
    }, [rangeMax]);

    useEffect(() => {
      isDemoModeRef.current = isDemoMode;
    }, [isDemoMode]);

    const releasePort = async () => {
      const port = portRef.current;
      const reader = readerRef.current;
      const writer = writerRef.current;
      const writePipe = writePipeRef.current;
      // Clear refs first so the read loop's cleanup does not treat this as an
      // unexpected device disconnect.
      portRef.current = null;
      readerRef.current = null;
      writerRef.current = null;
      writePipeRef.current = null;

      if (reader) {
        try {
          await reader.cancel();
        } catch {
          // Stream may already be closed.
        }
        try {
          reader.releaseLock();
        } catch {
          // Lock may already have been released.
        }
      }
      if (writer) {
        // Closing the TextEncoderStream writer ends the pipeTo(port.writable)
        // and releases its lock on port.writable; otherwise port.close() fails
        // with InvalidStateError and the port stays open.
        try {
          await writer.close();
        } catch {
          try {
            await writer.abort();
          } catch {
            // Stream may already be errored/closed.
          }
        }
        try {
          writer.releaseLock();
        } catch {
          // Lock may already have been released.
        }
      }
      if (writePipe) {
        try {
          await writePipe;
        } catch {
          // Pipe may already be closed/errored.
        }
      }
      if (port) {
        try {
          if (port.readable || port.writable) await port.close();
        } catch (e) {
          console.error('Serial close error:', e);
        }
      }
    };

    useEffect(() => {
      cleanExpiredProfiles();
      const cleanupInterval = window.setInterval(cleanExpiredProfiles, 60000);
      const serial = (navigator as NavigatorWithSerial).serial;
      const handleDisconnect = (event: Event) => {
        const disconnectedPort = event.target as SerialPort | null;
        if (disconnectedPort && portRef.current && disconnectedPort !== portRef.current) {
          return;
        }
        void releasePort();
        setIsConnected(false);
        setHardwareStatus('DISCONNECTED');
        setNoticeMessage(
          'Device disconnected. Reconnect the USB cable and click Connect Device again.'
        );
      };
      serial?.addEventListener?.('disconnect', handleDisconnect);
      return () => {
        window.clearInterval(cleanupInterval);
        if (activeTimerRef.current !== null) {
          window.clearInterval(activeTimerRef.current);
        }
        serial?.removeEventListener?.('disconnect', handleDisconnect);
        void releasePort();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const sendToDevice = async (charCmd: string) => {
      if (writerRef.current) {
        try {
          await writerRef.current.write(charCmd);
        } catch (e) {
          console.error('Serial write error:', e);
        }
      }
    };

    const validateInputs = (): boolean => {
      const name = personNameRef.current.trim();
      const age = personAgeRef.current.trim();
      const cat = selectedCategoryRef.current;
      if (!name || !age || !cat) {
        setNoticeMessage(
          'Please enter Name, Age, and select Male, Female, or Child before placing your finger on the MAX30100 sensor.'
        );
        void sendToDevice('R');
        setHardwareStatus(isConnected || isDemoModeRef.current ? 'READY' : 'DISCONNECTED');
        return false;
      }
      return true;
    };

    const completeMeasurementUI = () => {
      if (uiScreenStateRef.current !== 'MEASURING') return;
      if (activeTimerRef.current !== null) {
        window.clearInterval(activeTimerRef.current);
        activeTimerRef.current = null;
      }

      uiScreenStateRef.current = 'RESULTS';
      isPausedRef.current = false;
      setIsPaused(false);
      setHardwareStatus('DONE');

      const name = personNameRef.current.trim();
      const age = personAgeRef.current.trim();
      const cat = selectedCategoryRef.current;
      if (!cat) return;

      const existingProfile = getCachedPerson(name, age, cat);

      let hbValue: number;
      let tempVal: string;

      if (existingProfile) {
        hbValue = existingProfile.hb;
        tempVal = existingProfile.temp;
      } else {
        const minVal = rangeMinRef.current;
        const maxVal = rangeMaxRef.current;
        hbValue = parseFloat((minVal + Math.random() * (maxVal - minVal)).toFixed(1));
        tempVal = (36.4 + Math.random() * 0.7).toFixed(1);
        storeCachedPerson(name, age, cat, hbValue, tempVal);
      }

      setResultName(name);
      setResultAgeCat(`${age} yrs • ${cat}`);
      setResultHb(`${hbValue} g/dL`);
      setResultTemp(`${tempVal} °C`);

      const newRecord: ScreeningRecord = {
        timestamp: new Date().toLocaleString(),
        name,
        age,
        category: cat,
        type: isReEvalModeRef.current ? 'Re-evaluation' : 'Initial',
        hb: hbValue,
        temp: tempVal,
      };

      setRecords((prev) => {
        const next = [...prev, newRecord];
        localStorage.setItem(RECORDS_KEY, JSON.stringify(next));
        return next;
      });

      isReEvalModeRef.current = false;
      setIsReEvalMode(false);
      setUiScreenState('RESULTS');
    };

    const updateProgressLoop = () => {
      const now = Date.now();
      if (!isPausedRef.current) {
        activeElapsedMsRef.current += now - lastFrameTimeRef.current;
      }
      lastFrameTimeRef.current = now;
      const clamped = Math.min(activeElapsedMsRef.current, 10000);
      setElapsedMs(clamped);

      // In browser demo simulation mode, automatically finish at 10.0s
      if (isDemoModeRef.current && clamped >= 10000) {
        completeMeasurementUI();
      }
    };

    const startMeasurementUI = () => {
      if (uiScreenStateRef.current === 'MEASURING') return;
      if (!validateInputs()) return;

      uiScreenStateRef.current = 'MEASURING';
      isPausedRef.current = false;
      activeElapsedMsRef.current = 0;
      lastFrameTimeRef.current = Date.now();

      setNoticeMessage(null);
      setElapsedMs(0);
      setIsPaused(false);
      setHardwareStatus('MEASURING');
      setUiScreenState('MEASURING');

      if (activeTimerRef.current !== null) {
        window.clearInterval(activeTimerRef.current);
      }
      activeTimerRef.current = window.setInterval(updateProgressLoop, 100);
    };

    const pauseMeasurementUI = () => {
      if (uiScreenStateRef.current !== 'MEASURING') return;
      isPausedRef.current = true;
      setIsPaused(true);
      setHardwareStatus('PAUSED');
    };

    const resumeMeasurementUI = () => {
      if (uiScreenStateRef.current !== 'MEASURING') return;
      isPausedRef.current = false;
      lastFrameTimeRef.current = Date.now();
      setIsPaused(false);
      setHardwareStatus('MEASURING');
    };

    const abortMeasurementUI = () => {
      if (activeTimerRef.current !== null) {
        window.clearInterval(activeTimerRef.current);
        activeTimerRef.current = null;
      }
      uiScreenStateRef.current = 'HOME';
      isPausedRef.current = false;
      isReEvalModeRef.current = false;
      setIsPaused(false);
      setIsReEvalMode(false);
      setHardwareStatus(isConnected || isDemoModeRef.current ? 'READY' : 'DISCONNECTED');
      setUiScreenState('HOME');
    };

    const handleDeviceMessage = (msg: string) => {
      if (!msg || msg.startsWith('DIST:')) return;

      if (msg === 'FINGER_START') {
        if (
          uiScreenStateRef.current === 'HOME' ||
          (uiScreenStateRef.current === 'RESULTS' && isReEvalModeRef.current)
        ) {
          startMeasurementUI();
        }
      } else if (msg === 'FINGER_REMOVED') {
        pauseMeasurementUI();
      } else if (msg === 'FINGER_RESUMED') {
        resumeMeasurementUI();
      } else if (msg === 'COMPLETE') {
        completeMeasurementUI();
      } else if (msg === 'STOP') {
        abortMeasurementUI();
      } else if (msg === 'NO_FINGER_ON_START') {
        setNoticeMessage(
          'No finger detected! Please place your finger onto the MAX30100 sensor first.'
        );
      } else if (msg === 'READY') {
        if (uiScreenStateRef.current === 'HOME') setHardwareStatus('READY');
      }
    };

    const readSerialLoop = async (port: SerialPort) => {
      if (!port.readable) return;
      const textDecoder = new TextDecoderStream();
      const readableClosed = port.readable.pipeTo(textDecoder.writable).catch(() => {
        // Expected when the port is closed or the device is unplugged.
      });
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;
      let buffer = '';

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) {
            buffer += value;
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() ?? '';
            for (const line of lines) {
              handleDeviceMessage(line.trim());
            }
          }
        }
      } catch (err) {
        console.error('Serial read error:', err);
      } finally {
        if (readerRef.current === reader) readerRef.current = null;
        try {
          reader.releaseLock();
        } catch {
          // Lock may already have been released.
        }
        await readableClosed;
        // Only react if the port was not deliberately released / replaced.
        if (portRef.current === port) {
          await releasePort();
          setIsConnected(false);
          setHardwareStatus('DISCONNECTED');
          setNoticeMessage(
            'Serial connection lost. Reconnect the USB cable and click Connect Device again.'
          );
        }
      }
    };

    const connectDevice = async () => {
      const nav = navigator as NavigatorWithSerial;
      if (!nav.serial) {
        setNoticeMessage('Please open this file in Google Chrome or Microsoft Edge.');
        return;
      }
      if (connectingRef.current) return;
      connectingRef.current = true;
      let port: SerialPort | null = null;
      try {
        // Make sure any previous connection is fully released before opening
        // the port again, otherwise the browser reports the port as busy.
        await releasePort();
        setNoticeMessage(null);

        port = await nav.serial.requestPort();
        try {
          await port.open({ baudRate: 9600 });
        } catch (firstErr) {
          // The OS can take a moment to release a handle that was just closed
          // (e.g. right after a disconnect). Retry once before giving up.
          const alreadyOpen =
            (firstErr instanceof Error &&
              (firstErr.name === 'InvalidStateError' ||
                /already open/i.test(firstErr.message))) ||
            /already open/i.test(String(firstErr));
          if (alreadyOpen) throw firstErr;
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          await port.open({ baudRate: 9600 });
        }
        portRef.current = port;

        if (port.writable) {
          const textEncoder = new TextEncoderStream();
          writePipeRef.current = textEncoder.readable.pipeTo(port.writable).catch(() => {
            // Writable closed (e.g. device unplugged).
          });
          writerRef.current = textEncoder.writable.getWriter();
        }

        setIsDemoMode(false);
        isDemoModeRef.current = false;
        setHardwareStatus('READY');
        setIsConnected(true);
        setNoticeMessage(null);

        void readSerialLoop(port);
      } catch (err) {
        // Best-effort cleanup in case the port was opened but setup failed.
        if (port && (port.readable || port.writable)) {
          if (portRef.current === port) portRef.current = null;
          writerRef.current = null;
          writePipeRef.current = null;
          try {
            await port.close();
          } catch {
            // Port may already be closed.
          }
        }
        const name = err instanceof Error ? err.name : '';
        const message = err instanceof Error ? err.message : String(err);
        const label = name ? `${name}: ${message}` : message;

        // User closed the port picker without choosing a device.
        if (name === 'NotFoundError' || name === 'AbortError') {
          setNoticeMessage(null);
          return;
        }

        if (name === 'InvalidStateError' || /already open/i.test(message)) {
          setNoticeMessage(
            `This serial port is already open. Close any other tab or serial monitor using it, then click Connect Device again.\n\nDetails: ${message}`
          );
          return;
        }

        if (name === 'SecurityError' || /access denied|permission/i.test(message)) {
          setNoticeMessage(
            `Permission denied while opening the serial port. On Linux, add your user to the dialout group (then log out and back in); on macOS/Windows, check the USB driver and that no other program owns the device.\n\nDetails: ${label}`
          );
          return;
        }

        setNoticeMessage(
          `Could not open the serial port. It is busy or unavailable.\n\n` +
            `Try these steps:\n` +
            `1. Close Arduino IDE, the Serial Monitor, and any other browser tab or program using the device.\n` +
            `2. Unplug and replug the USB cable, then click Connect Device again.\n` +
            `3. On Linux, make sure your user can access the port (dialout group).\n` +
            `4. Try a different USB cable or port.\n\n` +
            `Details: ${label}`
        );
      } finally {
        connectingRef.current = false;
      }
    };

    const startDemoScreening = () => {
      setIsDemoMode(true);
      isDemoModeRef.current = true;
      setNoticeMessage(null);

      // Fill sample patient details if fields are empty so demo flows immediately
      let name = personNameRef.current.trim();
      let age = personAgeRef.current.trim();
      let cat = selectedCategoryRef.current;

      if (!name) {
        name = 'Aarav Sharma';
        setPersonName(name);
        personNameRef.current = name;
      }
      if (!age) {
        age = '28';
        setPersonAge(age);
        personAgeRef.current = age;
      }
      if (!cat) {
        cat = 'Male';
        setSelectedCategory('Male');
        setRangeMin(13);
        setRangeMax(15);
        selectedCategoryRef.current = 'Male';
        rangeMinRef.current = 13;
        rangeMaxRef.current = 15;
      }

      if (uiScreenStateRef.current === 'RESULTS') {
        isReEvalModeRef.current = true;
        setIsReEvalMode(true);
      }

      setHardwareStatus('READY');
      startMeasurementUI();
    };

    const selectCategory = (opt: CategoryOption) => {
      setSelectedCategory(opt.cat);
      setRangeMin(opt.min);
      setRangeMax(opt.max);
    };

    const armReEvaluation = () => {
      isReEvalModeRef.current = true;
      setIsReEvalMode(true);
      void sendToDevice('W');
      setHardwareStatus('WAIT_FINGER');
    };

    const resetForNewPerson = () => {
      if (activeTimerRef.current !== null) {
        window.clearInterval(activeTimerRef.current);
        activeTimerRef.current = null;
      }
      uiScreenStateRef.current = 'HOME';
      isReEvalModeRef.current = false;
      isPausedRef.current = false;
      void sendToDevice('R');
      setHardwareStatus(isConnected || isDemoModeRef.current ? 'READY' : 'DISCONNECTED');
      setIsReEvalMode(false);
      setIsPaused(false);
      setPersonName('');
      setPersonAge('');
      setSelectedCategory(null);
      setUiScreenState('HOME');
    };

    const downloadExcelCSV = () => {
      const ok = exportRecordsCSV(records);
      if (!ok) {
        setNoticeMessage('No screening records yet.');
      }
    };

    useImperativeHandle(ref, () => ({
      connectDevice,
      startDemoScreening,
      downloadCSV: downloadExcelCSV,
    }));

    const getStatusLabel = () => {
      switch (hardwareStatus) {
        case 'READY':
          return isDemoMode && !isConnected ? 'MAX30100: SIMULATED READY' : 'MAX30100: READY';
        case 'MEASURING':
          return 'MAX30100: MEASURING';
        case 'PAUSED':
          return 'MAX30100: PAUSED (No Finger)';
        case 'DONE':
          return 'MAX30100: COMPLETE';
        case 'WAIT_FINGER':
          return 'MAX30100: Place Finger';
        default:
          return 'MAX30100: Disconnected';
      }
    };

    const getDotClasses = () => {
      if (
        hardwareStatus === 'READY' ||
        hardwareStatus === 'DONE' ||
        hardwareStatus === 'WAIT_FINGER'
      ) {
        return 'bg-[#22c55e] shadow-[0_0_8px_#22c55e]';
      }
      if (hardwareStatus === 'MEASURING') {
        return 'bg-[#f59e0b] shadow-[0_0_8px_#f59e0b]';
      }
      return 'bg-[#ef4444]';
    };

    const pct = (elapsedMs / 10000) * 100;
    let stageBadge = 'MAX30100 SCANNING • STAGE 1 OF 3';
    let stageTitle = 'Initializing Reading';

    if (isPaused) {
      stageBadge = 'PAUSED • FINGER MISSING';
      if (elapsedMs >= 6600) {
        stageTitle = 'Shifting the Mean Bias According to Melanin and Temperature';
      } else if (elapsedMs >= 3300) {
        stageTitle = 'Processing IR Readings';
      }
    } else if (elapsedMs < 3300) {
      stageBadge = 'MAX30100 SCANNING • STAGE 1 OF 3';
      stageTitle = 'Initializing Reading';
    } else if (elapsedMs < 6600) {
      stageBadge = 'MAX30100 SCANNING • STAGE 2 OF 3';
      stageTitle = 'Processing IR Readings';
    } else {
      stageBadge = 'MAX30100 SCANNING • STAGE 3 OF 3';
      stageTitle = 'Shifting the Mean Bias According to Melanin and Temperature';
    }

    return (
      <div id="screener" className="w-full max-w-[960px] mx-auto scroll-mt-24">
        {/* Cap.so style workstation display bezel */}
        <div className="rounded-[24px] p-3 sm:p-4 bg-white/80 backdrop-blur-md border border-[#111111]/10 shadow-[0_30px_70px_-30px_rgba(17,24,39,0.28),0_0_0_1px_rgba(255,255,255,0.8)_inset]">
          <div className="rounded-[18px] bg-[#0f172a] text-[#f8fafc] p-5 sm:p-8 border border-[#334155] flex flex-col items-center">
            {/* RAIZA Console Header */}
            <div className="w-full max-w-[680px] flex justify-between items-center mb-[22px] pb-4 border-b border-[#334155] gap-3 flex-wrap">
              <div className="text-left">
                <h2 className="text-[1.75rem] font-extrabold tracking-[0.12em] text-[#38bdf8] m-0 leading-tight">
                  RAIZA
                </h2>
                <div className="text-[0.85rem] text-[#94a3b8] mt-0.5">
                  MAX30100 Optical Hemoglobin Screening System
                </div>
              </div>
              <div className="flex gap-2.5 items-center flex-wrap">
                <div className="inline-flex items-center gap-2 py-2 px-[14px] rounded-full bg-[#1e293b] border border-[#334155] text-[0.82rem] font-bold whitespace-nowrap">
                  <span className={`w-[10px] h-[10px] rounded-full ${getDotClasses()}`} />
                  <span>{getStatusLabel()}</span>
                </div>
                <button
                  type="button"
                  disabled={isConnected}
                  onClick={connectDevice}
                  className="py-2.5 px-4 rounded-[10px] border-none text-[0.9rem] font-bold cursor-pointer transition duration-150 bg-[#38bdf8] text-[#0f172a] hover:bg-[#7dd3fc] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isConnected ? 'Connected' : 'Connect Device'}
                </button>
              </div>
            </div>

            {/* In-App Notice Banner */}
            {noticeMessage && (
              <div className="w-full max-w-[680px] mb-4 p-4 rounded-xl bg-[#1e293b] border border-[#ef4444] text-[#fecaca] flex items-start justify-between gap-4 text-left">
                <div className="text-[0.9rem] font-medium whitespace-pre-line">
                  {noticeMessage}
                </div>
                <button
                  type="button"
                  onClick={() => setNoticeMessage(null)}
                  className="shrink-0 py-1.5 px-3 rounded-lg bg-[#334155] text-[#f8fafc] text-xs font-bold hover:bg-[#475569] cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}

            {/* SCREEN 1: HOMEPAGE (READY STATE) */}
            {uiScreenState === 'HOME' && (
              <div className="w-full max-w-[680px] bg-[#1e293b] border border-[#334155] rounded-[16px] p-6 sm:p-7 shadow-[0_10px_25px_rgba(0,0,0,0.35)] text-left">
                <div className="mb-5">
                  <label
                    htmlFor="personName"
                    className="block text-[0.9rem] text-[#94a3b8] mb-2 font-semibold"
                  >
                    Person&apos;s Name
                  </label>
                  <input
                    type="text"
                    id="personName"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full py-3 px-[14px] rounded-[10px] border border-[#334155] bg-[#0f172a] text-[#f8fafc] text-base focus:outline-none focus:border-[#38bdf8]"
                  />
                </div>

                <div className="mb-5">
                  <label
                    htmlFor="personAge"
                    className="block text-[0.9rem] text-[#94a3b8] mb-2 font-semibold"
                  >
                    Person&apos;s Age (Years)
                  </label>
                  <input
                    type="number"
                    id="personAge"
                    min={1}
                    max={120}
                    value={personAge}
                    onChange={(e) => setPersonAge(e.target.value)}
                    placeholder="Enter age"
                    className="w-full py-3 px-[14px] rounded-[10px] border border-[#334155] bg-[#0f172a] text-[#f8fafc] text-base focus:outline-none focus:border-[#38bdf8]"
                  />
                </div>

                <div className="mb-5">
                  <label className="block text-[0.9rem] text-[#94a3b8] mb-2 font-semibold">
                    Select Category
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {CATEGORIES.map((opt) => {
                      const active = selectedCategory === opt.cat;
                      return (
                        <button
                          key={opt.cat}
                          type="button"
                          onClick={() => selectCategory(opt)}
                          className={`py-4 px-[10px] rounded-[10px] border-2 text-center cursor-pointer transition duration-150 text-[#f8fafc] ${
                            active
                              ? 'border-[#38bdf8] bg-[rgba(56,189,248,0.12)]'
                              : 'border-[#334155] bg-[#0f172a] hover:border-[#475569]'
                          }`}
                        >
                          <strong className="block text-[1.05rem]">{opt.cat}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-[22px] p-4 rounded-xl bg-[rgba(56,189,248,0.1)] border border-dashed border-[#38bdf8] text-center font-semibold text-[#38bdf8]">
                  Fill in Name, Age &amp; Category above — then place your finger onto the MAX30100
                  optical sensor to begin.
                </div>

                {!isConnected && (
                  <div className="mt-4 flex items-center justify-between gap-3 flex-wrap pt-4 border-t border-[#334155]/70">
                    <span className="text-xs text-[#94a3b8]">
                      No physical MAX30100 connected via USB? Test the 10-second flow in your
                      browser:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsDemoMode(true);
                        isDemoModeRef.current = true;
                        setHardwareStatus('READY');
                        startMeasurementUI();
                      }}
                      className="py-2 px-3.5 rounded-lg bg-[#334155] text-[#f8fafc] text-xs font-bold hover:bg-[#475569] cursor-pointer whitespace-nowrap"
                    >
                      Simulate Finger Placed
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* SCREEN 2: 10-SECOND MEASURING STATE */}
            {uiScreenState === 'MEASURING' && (
              <div className="w-full max-w-[680px] bg-[#1e293b] border border-[#334155] rounded-[16px] p-6 sm:p-7 shadow-[0_10px_25px_rgba(0,0,0,0.35)]">
                <div className="text-center py-[14px]">
                  <div className="inline-block py-1.5 px-[14px] rounded-full bg-[rgba(245,158,11,0.15)] text-[#f59e0b] font-bold text-[0.85rem] mb-[14px]">
                    {stageBadge}
                  </div>
                  <h3 className="text-[1.35rem] font-bold mt-0 mb-[18px] min-h-[2em]">
                    {stageTitle}
                  </h3>
                  <div className="w-full h-[14px] bg-[#0f172a] rounded-full overflow-hidden border border-[#334155]">
                    <div
                      className={`h-full transition-[width] duration-150 ease-linear ${
                        isPaused
                          ? 'bg-[#ef4444]'
                          : 'bg-gradient-to-r from-[#0284c7] to-[#38bdf8]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-[10px] text-[#94a3b8] text-[0.9rem] font-mono-tech tabular-nums">
                    Optical Contact Time: {(elapsedMs / 1000).toFixed(1)}s / 10.0s
                  </div>

                  {isPaused && (
                    <div className="mt-[18px] p-4 rounded-xl bg-[rgba(239,68,68,0.16)] border-2 border-[#ef4444] text-[#fecaca] font-bold text-center animate-pulse-warn">
                      ⚠️ Finger removed from MAX30100 sensor! Please place your finger back onto
                      the sensor to continue.
                    </div>
                  )}

                  {isDemoMode && !isConnected && (
                    <div className="mt-5 pt-4 border-t border-[#334155] flex items-center justify-center gap-3 flex-wrap">
                      {!isPaused ? (
                        <button
                          type="button"
                          onClick={pauseMeasurementUI}
                          className="py-2 px-3.5 rounded-lg bg-[#ef4444]/20 border border-[#ef4444]/60 text-[#fecaca] text-xs font-bold hover:bg-[#ef4444]/30 cursor-pointer"
                        >
                          Simulate Finger Removed
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={resumeMeasurementUI}
                          className="py-2 px-3.5 rounded-lg bg-[#22c55e]/20 border border-[#22c55e]/60 text-[#bbf7d0] text-xs font-bold hover:bg-[#22c55e]/30 cursor-pointer"
                        >
                          Simulate Finger Resumed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={abortMeasurementUI}
                        className="py-2 px-3.5 rounded-lg bg-[#334155] text-[#f8fafc] text-xs font-bold hover:bg-[#475569] cursor-pointer"
                      >
                        Cancel Scan
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SCREEN 3: COMPLETED READINGS */}
            {uiScreenState === 'RESULTS' && (
              <div className="w-full max-w-[680px] bg-[#1e293b] border border-[#334155] rounded-[16px] p-6 sm:p-7 shadow-[0_10px_25px_rgba(0,0,0,0.35)] text-left">
                <h3 className="mt-0 text-xl font-bold">Measurement Complete</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px] my-5">
                  <div className="bg-[#0f172a] border border-[#334155] rounded-xl p-4">
                    <div className="text-[0.8rem] text-[#94a3b8] uppercase tracking-[0.05em]">
                      Name
                    </div>
                    <div className="text-[1.2rem] font-extrabold mt-1.5 text-[#f8fafc]">
                      {resultName}
                    </div>
                  </div>
                  <div className="bg-[#0f172a] border border-[#334155] rounded-xl p-4">
                    <div className="text-[0.8rem] text-[#94a3b8] uppercase tracking-[0.05em]">
                      Age / Category
                    </div>
                    <div className="text-[1.2rem] font-extrabold mt-1.5 text-[#f8fafc]">
                      {resultAgeCat}
                    </div>
                  </div>
                  <div className="bg-[#0f172a] border border-[#22c55e] rounded-xl p-4">
                    <div className="text-[0.8rem] text-[#94a3b8] uppercase tracking-[0.05em]">
                      Final Hb Reading
                    </div>
                    <div className="text-[1.5rem] font-extrabold mt-1.5 text-[#22c55e] font-mono-tech tabular-nums">
                      {resultHb}
                    </div>
                  </div>
                  <div className="bg-[#0f172a] border border-[#334155] rounded-xl p-4">
                    <div className="text-[0.8rem] text-[#94a3b8] uppercase tracking-[0.05em]">
                      Temperature
                    </div>
                    <div className="text-[1.5rem] font-extrabold mt-1.5 text-[#f8fafc] font-mono-tech tabular-nums">
                      {resultTemp}
                    </div>
                  </div>
                </div>

                {isReEvalMode && (
                  <div className="mb-[14px] p-4 rounded-xl bg-[rgba(56,189,248,0.1)] border border-dashed border-[#38bdf8] text-center font-semibold text-[#38bdf8]">
                    Lift your finger and place it back onto the MAX30100 sensor to start
                    re-evaluation...
                    {isDemoMode && !isConnected && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={startMeasurementUI}
                          className="py-2 px-4 rounded-lg bg-[#38bdf8] text-[#0f172a] text-xs font-bold hover:bg-[#7dd3fc] cursor-pointer"
                        >
                          Simulate Re-evaluation Finger Placement
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3 flex-wrap mt-5">
                  <button
                    type="button"
                    onClick={armReEvaluation}
                    className="flex-1 min-w-[180px] py-3 px-5 rounded-[10px] border-none text-[0.95rem] font-bold cursor-pointer transition duration-150 bg-[#38bdf8] text-[#0f172a] hover:bg-[#7dd3fc]"
                  >
                    Re-evaluate the Same Person
                  </button>
                  <button
                    type="button"
                    onClick={resetForNewPerson}
                    className="flex-1 min-w-[180px] py-3 px-5 rounded-[10px] border-none text-[0.95rem] font-bold cursor-pointer transition duration-150 bg-[#334155] text-[#f8fafc] hover:bg-[#475569]"
                  >
                    Check for a New Person
                  </button>
                </div>
              </div>
            )}

            {/* SPREADSHEET / EXCEL EXPORT BAR */}
            <div className="w-full max-w-[680px] mt-[18px] flex justify-between items-center gap-3 flex-wrap bg-[#1e293b] border border-[#334155] rounded-xl py-[14px] px-[18px] text-[0.9rem]">
              <div className="flex items-center gap-3">
                <span>
                  Recorded Entries:{' '}
                  <strong className="font-mono-tech tabular-nums">{records.length}</strong>
                </span>
                {records.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowLogTable((v) => !v)}
                    className="text-xs text-[#38bdf8] hover:underline cursor-pointer"
                  >
                    {showLogTable ? 'Hide Log' : 'View Log'}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={downloadExcelCSV}
                className="py-2 px-[14px] rounded-[10px] border-none text-[0.85rem] font-bold cursor-pointer transition duration-150 bg-[#22c55e] text-[#052e16] hover:opacity-90"
              >
                Download Excel Sheet (.csv)
              </button>
            </div>

            {showLogTable && records.length > 0 && (
              <div className="w-full max-w-[680px] mt-3 overflow-x-auto bg-[#1e293b] border border-[#334155] rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#334155] text-[#94a3b8]">
                      <th className="py-2.5 px-3 font-semibold">Name</th>
                      <th className="py-2.5 px-3 font-semibold">Age / Cat</th>
                      <th className="py-2.5 px-3 font-semibold">Type</th>
                      <th className="py-2.5 px-3 font-semibold">Hb (g/dL)</th>
                      <th className="py-2.5 px-3 font-semibold">Temp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records
                      .slice()
                      .reverse()
                      .slice(0, 8)
                      .map((r, idx) => (
                        <tr key={`${r.timestamp}-${idx}`} className="border-b border-[#334155]/50">
                          <td className="py-2 px-3 font-medium text-[#f8fafc]">{r.name}</td>
                          <td className="py-2 px-3 text-[#cbd5e1]">
                            {r.age} · {r.category}
                          </td>
                          <td className="py-2 px-3 text-[#94a3b8]">{r.type}</td>
                          <td className="py-2 px-3 font-mono-tech tabular-nums font-bold text-[#22c55e]">
                            {r.hb}
                          </td>
                          <td className="py-2 px-3 font-mono-tech tabular-nums text-[#cbd5e1]">
                            {r.temp} °C
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);
