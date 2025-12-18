import React, { useEffect, useState, useRef } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebaseConfig.js";
import emailjs from "@emailjs/browser";

const FaultMonitor = ({ userEmail }) => {
  const [voltage, setVoltage] = useState("--");
  const [current, setCurrent] = useState("--");
  const [temperature, setTemperature] = useState("--");
  const [status, setStatus] = useState("Checking...");

  const faultSentRef = useRef(false);

  // -----------------------------
  // SEND EMAIL
  // -----------------------------
  const sendEmail = (faultType, faultValue, v, c, t) => {
    console.log("📡 FAULT EMAIL DEBUG START");
    console.log("👤 userEmail received:", userEmail);

    if (!userEmail) {
      console.warn("⚠ userEmail is NULL — cannot send email");
      console.log("📡 FAULT EMAIL DEBUG END");
      return;
    }

    const params = {
      to_email: userEmail,
      fault_type: faultType,
      fault_value: faultValue,
      voltage: v,
      current: c,
      temperature: t,
      timestamp: new Date().toLocaleString(),
    };

    console.log("📩 EmailJS Params:", params);

    emailjs
      .send("service_e44uwbg", "template_wgk7b0g", params, "4jXKoHzBol3z_b-l_")
      .then((res) => {
        console.log("✅ Fault Email Sent Successfully:", res);
      })
      .catch((err) => {
        console.error("❌ EmailJS Error:", err);
      });

    console.log("📡 FAULT EMAIL DEBUG END");
  };

  // -----------------------------
  // CHECK FAULT CONDITIONS
  // -----------------------------
  const checkFaults = (v, c, t) => {
    console.log("🔍 Checking Faults:", { v, c, t });

    if (v > 11) {
      setStatus("⚠ Over Voltage Fault");
      if (!faultSentRef.current) {
        sendEmail("Over Voltage", v, v, c, t);
        faultSentRef.current = true;
      }
    } else if (v < 180) {
      setStatus("⚠ Under Voltage Fault");
      if (!faultSentRef.current) {
        sendEmail("Under Voltage", v, v, c, t);
        faultSentRef.current = true;
      }
    } else if (c > 10) {
      setStatus("⚠ Over Current Fault");
      if (!faultSentRef.current) {
        sendEmail("Over Current", c, v, c, t);
        faultSentRef.current = true;
      }
    } else if (t > 60) {
      setStatus("⚠ Over Temperature Fault");
      if (!faultSentRef.current) {
        sendEmail("Over Temperature", t, v, c, t);
        faultSentRef.current = true;
      }
    } else {
      setStatus("✔ Normal — No Fault");
      faultSentRef.current = false; // Reset when back to normal
    }
  };

  // -----------------------------
  // FIREBASE LISTENER
  // -----------------------------
  useEffect(() => {
    console.log("📡 Listening to Firebase /Battery...");

    const dataRef = ref(db, "Battery");

    onValue(dataRef, (snapshot) => {
      const data = snapshot.val();

      console.log("📥 Firebase Data Received:", data);

      if (!data) return;

      const v = data.Voltage;
      const c = data.Current;
      const t = data.Temperature;

      setVoltage(v);
      setCurrent(c);
      setTemperature(t);

      checkFaults(v, c, t);
    });
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>EV Fault Detection Dashboard</h2>

      <p>Voltage: {voltage} V</p>
      <p>Current: {current} A</p>
      <p>Temperature: {temperature} °C</p>

      <h3>Status: {status}</h3>
    </div>
  );
};

export default FaultMonitor;
