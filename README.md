# Badminton Tracker

An IoT badminton swing tracker that detects shots in real-time using an ESP32 + MPU6050 IMU, streaming data over Bluetooth to a React web dashboard.

## What It Does

Mount the sensor on your racket and it detects every swing — measuring peak g-force, angular velocity, and duration. The companion web app connects via Web Bluetooth to display live session stats, swing-by-swing feed, and performance analytics.

### Firmware Features

- 200Hz IMU sampling (captures full swing profile in 10-20 samples)
- State machine swing detection (IDLE → SWINGING → COOLDOWN)
- Configurable thresholds for different play styles
- Peak acceleration and gyroscope tracking per swing
- BLE GATT server broadcasting swing events

### Web App Features

- Web Bluetooth connection with auto-discovery
- Live session recording with start/stop controls
- Real-time swing feed with g-force and rotation data
- Session statistics (shot count, averages, peaks)
- Battery level monitoring
- Offline-capable with IndexedDB storage (Dexie)

## Tech Stack

**Firmware:**
- ESP32-S3-DevKitC-1
- MPU6050 (GY-521) IMU over I2C
- PlatformIO + Arduino framework
- Adafruit MPU6050 & NeoPixel libraries

**Web App:**
- React 19, TypeScript, Vite
- Tailwind CSS 4
- Zustand (state management)
- Recharts (data visualization)
- Dexie (IndexedDB wrapper)
- Web Bluetooth API

## Hardware Setup

```
ESP32-S3 Wiring:
  SDA → GPIO 17
  SCL → GPIO 18
  VCC → 3V3
  GND → GND
```

The MPU6050 is configured for ±16g acceleration and ±2000°/s gyro range to capture hard smashes (15-25g).

## Getting Started

### Firmware

```bash
# Open in PlatformIO (VS Code extension)
# Build and upload to ESP32-S3
pio run --target upload

# Monitor serial output
pio device monitor
```

### Web App

```bash
cd badminton-tracker-app
npm install
npm run dev
# Opens at http://localhost:5173
```

Open in Chrome/Edge (Web Bluetooth required), click "Scan" to connect to the tracker.

## Project Structure

```
Badminton Tracker/
├── src/
│   └── main.cpp                 # ESP32 firmware (IMU sampling + swing detection)
├── platformio.ini               # PlatformIO config (ESP32-S3, libraries)
├── badminton-tracker-app/       # React web dashboard
│   └── src/
│       ├── app/                 # App shell & routing
│       ├── features/
│       │   ├── connection/      # BLE manager, device scanning, connection store
│       │   └── live-session/    # Session controls, swing feed, stats
│       ├── components/          # Shared UI (StatCard, BatteryIndicator)
│       ├── types/               # BLE config, session types
│       └── utils/               # Data parsing, formatters, constants
├── include/                     # C++ headers
├── lib/                         # PlatformIO libraries
└── test/                        # Firmware tests
```
