import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import iconMarker from "leaflet/dist/images/marker-icon.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

// Fix for default marker icons in Leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: iconRetina,
    iconUrl: iconMarker,
    shadowUrl: iconShadow,
});

function FoodMap({ foods }) {
    // Center of the map (defaulting to a generic location, e.g., Mumbai/Center of activity)
    // In a real app, we'd get the user's location or the average of points
    const center = [19.076, 72.8777];

    return (
        <div className="food-map-container" style={{ height: "500px", width: "100%", borderRadius: "16px", overflow: "hidden", border: "1px solid #475569" }}>
            <MapContainer center={center} zoom={11} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {foods.map((food) => {
                    // If mapping coordinates exist, use them. Otherwise, generate deterministic random offsets for demo
                    // In production, we would Geocode the address
                    const lat = food.lat || center[0] + (Math.random() - 0.5) * 0.1;
                    const lng = food.lng || center[1] + (Math.random() - 0.5) * 0.1;

                    return (
                        <Marker key={food._id || food.id} position={[lat, lng]}>
                            <Popup>
                                <div className="food-map-popup">
                                    <h3 style={{ margin: "0 0 5px", fontSize: "1rem", color: "#0f172a" }}>{food.foodDescription}</h3>
                                    <p style={{ margin: "0", fontSize: "0.9rem", color: "#475569" }}>
                                        {food.quantity} {food.quantityUnit}<br />
                                        Donor: {food.donorName}
                                    </p>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}

export default FoodMap;
