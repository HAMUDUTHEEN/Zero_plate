import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom icons
const startIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const stopIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Helper: Calculate distance between two points (Haversine formula)
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

// Map component to fit bounds
function MapBounds({ markers }) {
    const map = useMap();
    useEffect(() => {
        if (markers.length > 0) {
            const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [markers, map]);
    return null;
}

function RouteOptimizer({ selectedItems, onClose }) {
    const [route, setRoute] = useState([]);
    const [totalDistance, setTotalDistance] = useState(0);

    // Default start location (Mock: City Center)
    const START_LOCATION = {
        id: "start",
        lat: 19.0760,
        lng: 72.8777,
        name: "Start: City Center",
        type: "start"
    };

    useEffect(() => {
        if (!selectedItems || selectedItems.length === 0) return;
        calculateOptimalRoute();
    }, [selectedItems]);

    const calculateOptimalRoute = () => {
        // 1. Prepare places
        const places = selectedItems.map(item => ({
            ...item,
            lat: item.lat || (START_LOCATION.lat + (Math.random() - 0.5) * 0.1), // Fallback if missing
            lng: item.lng || (START_LOCATION.lng + (Math.random() - 0.5) * 0.1),
            type: "stop"
        }));

        // 2. Nearest Neighbor Algorithm
        const optimizedRoute = [START_LOCATION];
        let unvisited = [...places];
        let current = START_LOCATION;
        let dist = 0;

        while (unvisited.length > 0) {
            let nearestIndex = -1;
            let minDist = Infinity;

            for (let i = 0; i < unvisited.length; i++) {
                const d = getDistance(current.lat, current.lng, unvisited[i].lat, unvisited[i].lng);
                if (d < minDist) {
                    minDist = d;
                    nearestIndex = i;
                }
            }

            if (nearestIndex !== -1) {
                const nextStop = unvisited[nearestIndex];
                optimizedRoute.push(nextStop);
                dist += minDist;
                current = nextStop;
                unvisited.splice(nearestIndex, 1);
            }
        }

        setRoute(optimizedRoute);
        setTotalDistance(dist);
    };

    return (
        <div className="route-optimizer-modal">
            <div className="route-optimizer-content">
                <div className="route-header">
                    <h2>OPTIMIZED ROUTE 🚚</h2>
                    <button onClick={onClose} className="close-btn">×</button>
                </div>

                <div className="route-stats">
                    <div className="stat-item">
                        <span className="stat-value">{selectedItems.length}</span>
                        <span className="stat-label">Stops</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{totalDistance.toFixed(1)} km</span>
                        <span className="stat-label">Total Distance</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{(totalDistance * 1.5).toFixed(0)} min</span>
                        <span className="stat-label">Est. Time</span>
                    </div>
                </div>

                <div className="route-map-container">
                    {route.length > 0 && (
                        <MapContainer center={[START_LOCATION.lat, START_LOCATION.lng]} zoom={12} style={{ height: "100%", width: "100%" }}>
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />

                            <Polyline
                                positions={route.map(m => [m.lat, m.lng])}
                                color="#3b82f6"
                                weight={4}
                                dashArray="10, 10"
                                opacity={0.8}
                            />

                            {route.map((point, index) => (
                                <Marker
                                    key={point.id || index}
                                    position={[point.lat, point.lng]}
                                    icon={index === 0 ? startIcon : stopIcon}
                                >
                                    <Popup>
                                        <div className="route-popup">
                                            <strong>{index === 0 ? "Start" : `Stop #${index}`}</strong>
                                            <br />
                                            {point.foodDescription || point.name}
                                            <br />
                                            {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}

                            <MapBounds markers={route} />
                        </MapContainer>
                    )}
                </div>

                <div className="route-steps">
                    <h3>Your Route:</h3>
                    <ol>
                        {route.map((stop, i) => (
                            <li key={i} className={i === 0 ? "step-start" : "step-stop"}>
                                <span className="step-number">{i === 0 ? "🚩" : i}</span>
                                <div className="step-info">
                                    <strong>{i === 0 ? "Start Point" : stop.foodDescription}</strong>
                                    <p>{i === 0 ? "City Center" : `${stop.pickupAddress || 'Unknown Address'}, ${stop.city || ''}`}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>
    );
}

export default RouteOptimizer;
