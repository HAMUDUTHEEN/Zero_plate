import { useState, useEffect, useRef } from "react";
import * as tf from "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";

function FoodScanner({ onIdentify }) {
    const [model, setModel] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [imageURL, setImageURL] = useState(null);
    const [predictions, setPredictions] = useState([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const imageRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        loadModel();
    }, []);

    const loadModel = async () => {
        try {
            console.log("Loading MobileNet model...");
            const loadedModel = await mobilenet.load();
            setModel(loadedModel);
            setIsLoading(false);
            console.log("MobileNet model loaded.");
        } catch (error) {
            console.error("Failed to load model:", error);
            setIsLoading(false);
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setImageURL(url);
            setPredictions([]);
            // Small delay to allow image to render before analyzing
            setTimeout(() => analyzeImage(), 100);
        }
    };

    const analyzeImage = async () => {
        if (!model || !imageRef.current) return;

        setIsAnalyzing(true);
        try {
            const results = await model.classify(imageRef.current);
            setPredictions(results);
            setIsAnalyzing(false);

            if (results && results.length > 0) {
                // Pass the top result to the parent
                onIdentify(results[0].className);
            }
        } catch (error) {
            console.error("Analysis failed:", error);
            setIsAnalyzing(false);
        }
    };

    const triggerUpload = () => {
        fileInputRef.current.click();
    };

    return (
        <div className="food-scanner-container">
            <div className="scanner-header">
                <h3>AI Food Scanner 🤖</h3>
                <span className="scanner-status">
                    {isLoading ? "Loading Neural Network..." : "Ready to Scan"}
                </span>
            </div>

            <div className="scanner-preview">
                {imageURL ? (
                    <div className="scanner-image-wrapper">
                        <img
                            ref={imageRef}
                            src={imageURL}
                            alt="Scan preview"
                            crossOrigin="anonymous"
                            className={isAnalyzing ? "scanning-active" : ""}
                        />
                        {isAnalyzing && <div className="scan-line"></div>}
                    </div>
                ) : (
                    <div className="scanner-placeholder" onClick={triggerUpload}>
                        <span className="scanner-icon">📸</span>
                        <p>Tap to identifying food</p>
                    </div>
                )}
            </div>

            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageUpload}
                style={{ display: "none" }}
            />

            <div className="scanner-controls">
                <button
                    type="button"
                    className="btn btn-outline"
                    onClick={triggerUpload}
                    disabled={isLoading}
                >
                    {imageURL ? "Retake Photo" : "Upload Photo"}
                </button>
            </div>

            {predictions.length > 0 && (
                <div className="scanner-results">
                    <h4>AI Detected:</h4>
                    <ul>
                        {predictions.map((p, i) => (
                            <li key={i}>
                                <span className="prediction-name">{p.className}</span>
                                <span className="prediction-conf">{(p.probability * 100).toFixed(1)}%</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default FoodScanner;
