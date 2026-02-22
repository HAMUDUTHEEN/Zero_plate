import { useState, useEffect } from "react";
import { donationsAPI, foodRequestsAPI } from "../services/api.js";

function ImpactTicker() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch in parallel
                const [donations, requests] = await Promise.all([
                    donationsAPI.getAll(false).catch(() => []),
                    foodRequestsAPI.getAll().catch(() => [])
                ]);

                // Normalize data for the ticker
                const donationItems = donations.map(d => ({
                    type: "donation",
                    text: `${d.donorName || "Someone"} donated ${d.quantity} ${d.quantityUnit} of ${d.foodType}`,
                    date: new Date(d.createdAt || Date.now())
                }));

                const requestItems = requests.map(r => ({
                    type: "request",
                    text: `${r.ngoName || "An NGO"} requested ${r.foodDescription}`,
                    date: new Date(r.createdAt || Date.now())
                }));

                // Combine, sort by date desc, and take top 10
                const all = [...donationItems, ...requestItems]
                    .sort((a, b) => b.date - a.date)
                    .slice(0, 10);

                // If not enough data, add some placeholders to make the marquee look good
                if (all.length < 5) {
                    all.push({ type: "info", text: "Welcome to ZeroPlate! 🌍" });
                    all.push({ type: "info", text: "Join the movement to end hunger! 🤝" });
                    all.push({ type: "info", text: "Every meal saved counts! 🌱" });
                }

                setItems(all);
                setLoading(false);
            } catch (err) {
                console.error("Ticker data load failed", err);
                setLoading(false);
            }
        };

        fetchData();
        // Poll every 30 seconds
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading || items.length === 0) return null;

    return (
        <div className="impact-ticker-wrapper">
            <div className="impact-ticker-content">
                {items.map((item, i) => (
                    <span key={i} className="impact-ticker-item">
                        {item.type === "donation" && "🎁 "}
                        {item.type === "request" && "📢 "}
                        {item.type === "info" && "ℹ️ "}
                        {item.text}
                    </span>
                ))}
                {/* Duplicate for seamless loop effect */}
                {items.map((item, i) => (
                    <span key={`dup-${i}`} className="impact-ticker-item">
                        {item.type === "donation" && "🎁 "}
                        {item.type === "request" && "📢 "}
                        {item.type === "info" && "ℹ️ "}
                        {item.text}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default ImpactTicker;
