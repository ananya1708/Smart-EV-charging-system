import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom car icon
const carIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/744/744465.png", // 🚗 Car icon
  iconSize: [45, 45], // adjust size
  iconAnchor: [22, 45], // anchor bottom center
  popupAnchor: [0, -40],
});

export default function LiveMap() {
  const [position, setPosition] = useState([12.93355, 77.69302]); // Default near New Horizon
  const [address, setAddress] = useState("Fetching location...");
  const [lastUpdated, setLastUpdated] = useState("");

  // Fetch location periodically
  useEffect(() => {
    const fetchLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            setPosition([lat, lon]);
            setLastUpdated(new Date().toLocaleTimeString());

            // Reverse geocode to get readable address
            try {
              const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
              );
              const data = await response.json();
              setAddress(data.display_name || "Address not found");
            } catch (error) {
              console.error("Reverse geocoding failed:", error);
              setAddress("Unable to fetch address");
            }
          },
          (err) => {
            console.error("Geolocation error:", err);
            setAddress("Location access denied");
          }
        );
      } else {
        setAddress("Geolocation not supported");
      }
    };

    fetchLocation();
    const interval = setInterval(fetchLocation, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontWeight: "bold" }}>🚗 Live Vehicle Location (Updates every 5s)</h2>
      <p>
        <strong>Last Updated:</strong> {lastUpdated || "Loading..."}
      </p>
      <p style={{ color: "#1976d2", fontWeight: "500" }}>
        📍 <span dangerouslySetInnerHTML={{ __html: address }} />
      </p>
      <p style={{ color: "#666" }}>
        Lat: {position[0].toFixed(5)}, Lon: {position[1].toFixed(5)}
      </p>

      <MapContainer
        center={position}
        zoom={17}
        style={{
          height: "400px",
          width: "100%",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <Marker position={position} icon={carIcon}>
          <Popup>🚗 Your Current Vehicle Location</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
