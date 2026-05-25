/**
 * Badminton Tracker Firmware — Steps 1 & 2
 * 
 * Step 1: High-frequency IMU sampling at 200Hz with magnitude calculation
 * Step 2: Swing detection state machine (IDLE → SWINGING → COOLDOWN)
 * 
 * Hardware: ESP32-S3-DevKitC-1 + MPU6050 (GY-521) over I2C
 * Wiring:  SDA → GPIO 21, SCL → GPIO 35, VCC → 3V3, GND → G
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <math.h>

// ─── Pin Configuration ───────────────────────────────────────────
#define SDA_PIN 17
#define SCL_PIN 18

// ─── Sampling Configuration ──────────────────────────────────────
// 200Hz = 5ms between reads. Fast enough to capture a smash
// (which lasts ~50-100ms, giving us 10-20 samples per swing).
#define SAMPLE_INTERVAL_US 5000  // microseconds (5ms = 200Hz)

// ─── Swing Detection Thresholds ──────────────────────────────────
// These are starting values — you'll tune them by watching the
// serial output while swinging the sensor. Gravity alone reads ~1g,
// so a threshold of 3g means the sensor must experience 3x gravity
// to trigger a swing. A casual flick is ~3-5g, a hard smash is 15-25g.
//
// SWING_START_G:   magnitude must exceed this to enter SWINGING state
// SWING_END_G:     magnitude must drop below this to end the swing
// COOLDOWN_MS:     minimum time between swings (prevents one swing
//                  from registering twice due to follow-through bounce)
// MIN_SWING_MS:    swings shorter than this are noise, not real shots
// MAX_SWING_MS:    swings longer than this are probably not swings
//                  (e.g., slowly rotating the racket)

#define SWING_START_G    3.0f
#define SWING_END_G      2.0f
#define COOLDOWN_MS      300
#define MIN_SWING_MS     20
#define MAX_SWING_MS     500

// ─── Debug Output ────────────────────────────────────────────────
// RAW_OUTPUT: prints every sample (magnitude + gyro) at 200Hz.
//   Turn this ON first to see what the numbers look like, then
//   turn it OFF once you're happy — 200 lines/sec floods the
//   serial monitor and slightly delays the loop.
// SWING_OUTPUT: prints a summary line each time a swing is detected.
//   Leave this ON.

#define RAW_OUTPUT    false
#define SWING_OUTPUT  true

// ─── State Machine ───────────────────────────────────────────────

enum SwingState {
  IDLE,       // Waiting for acceleration to exceed SWING_START_G
  SWINGING,   // Tracking peak values until acceleration drops
  COOLDOWN    // Brief pause to prevent double-counting
};

// ─── Global Variables ────────────────────────────────────────────

Adafruit_MPU6050 mpu;

SwingState state = IDLE;
unsigned long lastSampleTime = 0;
unsigned long swingStartTime = 0;
unsigned long cooldownStartTime = 0;
unsigned int shotCount = 0;

// Peak tracking during a swing
float peakAccelG = 0.0f;
float peakGyro = 0.0f;     // peak angular velocity (deg/s)

// ─── Helper: compute acceleration magnitude in g ─────────────────
// The sensor returns m/s², so we divide by 9.81 to get g-force.
// We subtract ~1g from the result conceptually, but for swing
// detection the raw magnitude works fine — at rest it reads ~1g,
// and during a swing it spikes to 3-25g. The threshold accounts
// for the 1g baseline.

float computeMagnitudeG(float ax, float ay, float az) {
  return sqrtf(ax * ax + ay * ay + az * az) / 9.81f;
}

// ─── Helper: compute gyroscope magnitude (deg/s) ─────────────────
// Combined angular velocity across all axes. This tells us how
// fast the racket is rotating — useful for measuring wrist snap.

float computeGyroMagnitude(float gx, float gy, float gz) {
  return sqrtf(gx * gx + gy * gy + gz * gz);
}

// ─── Setup ───────────────────────────────────────────────────────

void setup() {
  USBSerial.begin(115200);
  delay(2000);  // Give serial time to connect
  USBSerial.println("=== Badminton Tracker Firmware ===");
  USBSerial.println("Step 1: 200Hz sampling with magnitude");
  USBSerial.println("Step 2: Swing detection state machine");
  USBSerial.println();

  Wire.begin(SDA_PIN, SCL_PIN);

  if (!mpu.begin(0x68, &Wire)) {
    USBSerial.println("ERROR: Failed to find MPU6050 chip!");
    USBSerial.println("Check wiring: SDA→21, SCL→35, VCC→3V3, GND→G");
    // Don't freeze forever — print error periodically so you know it's alive
    while (1) {
      USBSerial.println("...still waiting for MPU6050");
      delay(2000);
    }
  }

  USBSerial.println("MPU6050 Found!");

  // ±16g range: badminton smashes can hit 15-25g, so we need the
  // full range. Lower ranges (±2g, ±4g) would clip/saturate.
  mpu.setAccelerometerRange(MPU6050_RANGE_16_G);

  // ±2000°/s gyro range: fast wrist snaps can exceed 1000°/s,
  // so we use the maximum range to avoid clipping.
  mpu.setGyroRange(MPU6050_RANGE_2000_DEG);

  // 94Hz bandwidth: a balance between noise rejection and preserving
  // the sharp acceleration spikes we need. The previous 21Hz setting
  // was too aggressive — it smoothed out the peaks that distinguish
  // a smash from a clear. 94Hz lets through signals up to ~94Hz
  // while filtering higher-frequency vibration.
  mpu.setFilterBandwidth(MPU6050_BAND_94_HZ);

  USBSerial.println("Config: ±16g accel, ±2000°/s gyro, 94Hz filter");
  USBSerial.println("Sampling at 200Hz (5ms interval)");
  USBSerial.println();

  if (RAW_OUTPUT) {
    USBSerial.println("mag_g,gyro_dps");  // CSV header for raw output
  }

  lastSampleTime = micros();
}

// ─── Main Loop ───────────────────────────────────────────────────

void loop() {
  // Timer-based sampling instead of delay().
  // micros() gives microsecond precision. We check if enough time
  // has passed since the last sample. This is non-blocking — the
  // ESP32 can do other work (like BLE, later) between samples.
  unsigned long now = micros();
  if (now - lastSampleTime < SAMPLE_INTERVAL_US) {
    return;  // Not time for a sample yet
  }
  lastSampleTime = now;

  // ── Read sensor ──
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);

  float magG = computeMagnitudeG(a.acceleration.x, a.acceleration.y, a.acceleration.z);
  float gyroDps = computeGyroMagnitude(g.gyro.x, g.gyro.y, g.gyro.z);

  // Convert gyro from rad/s (what Adafruit library returns) to deg/s
  gyroDps = gyroDps * 57.2958f;  // 180/PI

  // ── Raw debug output ──
  if (RAW_OUTPUT) {
    USBSerial.print(magG, 2);
    USBSerial.print(",");
    USBSerial.println(gyroDps, 1);
  }

  // ── Swing detection state machine ──
  unsigned long nowMs = millis();

  switch (state) {
    case IDLE:
      if (magG >= SWING_START_G) {
        // Acceleration crossed the threshold — a swing is starting
        state = SWINGING;
        swingStartTime = nowMs;
        peakAccelG = magG;
        peakGyro = gyroDps;
      }
      break;

    case SWINGING:
      // Track the peak values throughout the swing
      if (magG > peakAccelG) peakAccelG = magG;
      if (gyroDps > peakGyro) peakGyro = gyroDps;

      if (magG < SWING_END_G) {
        // Acceleration dropped — swing is ending
        unsigned long swingDuration = nowMs - swingStartTime;

        // Only count it if it lasted a reasonable amount of time
        if (swingDuration >= MIN_SWING_MS && swingDuration <= MAX_SWING_MS) {
          shotCount++;

          if (SWING_OUTPUT) {
            USBSerial.println();
            USBSerial.print(">>> SWING #");
            USBSerial.print(shotCount);
            USBSerial.print("  peak=");
            USBSerial.print(peakAccelG, 1);
            USBSerial.print("g  gyro=");
            USBSerial.print(peakGyro, 0);
            USBSerial.print("°/s  dur=");
            USBSerial.print(swingDuration);
            USBSerial.println("ms");
            USBSerial.println();
          }
        }

        // Enter cooldown regardless of whether we counted it
        state = COOLDOWN;
        cooldownStartTime = nowMs;
      }

      // Safety: if the swing has been going for too long, bail out
      if (nowMs - swingStartTime > MAX_SWING_MS) {
        state = COOLDOWN;
        cooldownStartTime = nowMs;
      }
      break;

    case COOLDOWN:
      if (nowMs - cooldownStartTime >= COOLDOWN_MS) {
        state = IDLE;
      }
      break;
  }
}