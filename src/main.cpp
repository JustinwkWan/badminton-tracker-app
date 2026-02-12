#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

#define SDA_PIN 17
#define SCL_PIN 18
Adafruit_MPU6050 mpu;

void setup() {
  USBSerial.begin(115200);
  delay(2000);
  USBSerial.println("MPU6050 Test Starting...");

  Wire.begin(SDA_PIN, SCL_PIN);

  if (!mpu.begin(0x68, &Wire)) {
    USBSerial.println("Failed to find MPU6050 chip!");
    while (1) {
      delay(10);
    }
  }

  USBSerial.println("MPU6050 Found!");

  mpu.setAccelerometerRange(MPU6050_RANGE_16_G);
  mpu.setGyroRange(MPU6050_RANGE_2000_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  USBSerial.println("Setup complete! Reading data...");
  delay(100);
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);

  USBSerial.print("Accel X: "); USBSerial.print(a.acceleration.x);
  USBSerial.print(" Y: "); USBSerial.print(a.acceleration.y);
  USBSerial.print(" Z: "); USBSerial.print(a.acceleration.z);
  USBSerial.print("  |  Gyro X: "); USBSerial.print(g.gyro.x);
  USBSerial.print(" Y: "); USBSerial.print(g.gyro.y);
  USBSerial.print(" Z: "); USBSerial.println(g.gyro.z);

  delay(200);
}