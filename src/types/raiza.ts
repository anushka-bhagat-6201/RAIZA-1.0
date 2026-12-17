export interface SerialPortInfo {
  usbVendorId?: number;
  usbProductId?: number;
}

export interface SerialPort {
  readable: ReadableStream<BufferSource> | null;
  writable: WritableStream<Uint8Array> | null;
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  getInfo(): SerialPortInfo;
}

export interface NavigatorWithSerial extends Navigator {
  serial?: {
    requestPort(): Promise<SerialPort>;
    addEventListener?(type: 'disconnect', listener: (event: Event) => void): void;
    removeEventListener?(type: 'disconnect', listener: (event: Event) => void): void;
  };
}

export type HardwareStatus =
  | 'DISCONNECTED'
  | 'READY'
  | 'MEASURING'
  | 'PAUSED'
  | 'DONE'
  | 'WAIT_FINGER';

export type ScreenState = 'HOME' | 'MEASURING' | 'RESULTS';
export type CategoryName = 'Male' | 'Female' | 'Child';

export interface CategoryOption {
  cat: CategoryName;
  min: number;
  max: number;
  note: string;
}

export interface CachedProfile {
  name: string;
  age: string;
  category: CategoryName;
  hb: number;
  temp: string;
  createdAt: number;
  expiresAt: number;
}

export interface ScreeningRecord {
  timestamp: string;
  name: string;
  age: string;
  category: CategoryName;
  type: 'Initial' | 'Re-evaluation';
  hb: number;
  temp: string;
}

export const CATEGORIES: CategoryOption[] = [
  { cat: 'Male', min: 13, max: 15, note: '13.0 – 15.0 g/dL' },
  { cat: 'Female', min: 10, max: 13, note: '10.0 – 13.0 g/dL' },
  { cat: 'Child', min: 14, max: 16, note: '14.0 – 16.0 g/dL' },
];
