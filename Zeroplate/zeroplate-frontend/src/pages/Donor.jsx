import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { donationsAPI } from "../services/api.js";
import FoodScanner from "../components/FoodScanner";

const PREFILL_KEY = "zeroplate_donor_prefill";
const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  "AIzaSyDGaQG4WZK5G5yRu0g0_FkPijWwT33UEIs";

function Donor() {
  const location = useLocation();
  // Donor / contact details
  const [donorName, setDonorName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Food donation details
  const [foodType, setFoodType] = useState("");
  const [foodDescription, setFoodDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [quantityUnit, setQuantityUnit] = useState("portions");
  const [packaging, setPackaging] = useState("");
  const [expiryDateTime, setExpiryDateTime] = useState("");
  const [foodNotes, setFoodNotes] = useState("");

  // Pickup details
  const [pickupAddress, setPickupAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [pickupDateTime, setPickupDateTime] = useState("");
  const [pickupInstructions, setPickupInstructions] = useState("");

  // Optional preference
  const [donationPreference, setDonationPreference] = useState("Any NGO");

  // Photo upload
  const [photo, setPhoto] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoAnalysisError, setPhotoAnalysisError] = useState(null);
  const [photoAnalysisResult, setPhotoAnalysisResult] = useState(null);

  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const sectionStyle = { marginBottom: "28px" };
  const rowStyle = { display: "flex", gap: "12px", flexWrap: "wrap" };
  const rowItemStyle = (flex) => ({ flex: flex || "1 1 120px" });

  useEffect(() => {
    if (location.pathname !== "/donor") return;
    try {
      const raw = sessionStorage.getItem(PREFILL_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      sessionStorage.removeItem(PREFILL_KEY);
      if (data.donorName != null) setDonorName(String(data.donorName));
      if (data.contactPerson != null) setContactPerson(String(data.contactPerson));
      if (data.email != null) setEmail(String(data.email));
      if (data.phone != null) setPhone(String(data.phone));
      if (data.foodType != null) setFoodType(String(data.foodType));
      if (data.foodDescription != null) setFoodDescription(String(data.foodDescription));
      if (data.quantity != null) setQuantity(String(data.quantity));
      if (data.quantityUnit != null) setQuantityUnit(String(data.quantityUnit));
      if (data.packaging != null) setPackaging(String(data.packaging));
      if (data.expiryDateTime != null) setExpiryDateTime(normalizeDateTime(data.expiryDateTime));
      if (data.foodNotes != null) setFoodNotes(String(data.foodNotes));
      if (data.pickupAddress != null) setPickupAddress(String(data.pickupAddress));
      if (data.city != null) setCity(String(data.city));
      if (data.pincode != null) setPincode(String(data.pincode));
      if (data.pickupDateTime != null) setPickupDateTime(normalizeDateTime(data.pickupDateTime));
      if (data.pickupInstructions != null) setPickupInstructions(String(data.pickupInstructions));
      if (data.donationPreference != null) setDonationPreference(String(data.donationPreference));
    } catch (_) { }
  }, [location.pathname]);

  function normalizeDateTime(v) {
    const s = String(v).trim();
    if (!s) return "";
    return s.replace(" ", "T").slice(0, 16);
  }

  const identifyFoodFromPhoto = async (base64Image) => {
    setIsAnalyzingPhoto(true);
    setPhotoAnalysisError(null);
    setPhotoAnalysisResult(null);

    try {
      const mimeType =
        (base64Image.match(/^data:(image\/\w+);base64/) || [])[1] ||
        "image/jpeg";

      const cleanBase64 = base64Image.replace(
        /^data:image\/\w+;base64,/,
        ""
      );

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `
Analyze this food image.

Return ONLY valid JSON:

{
  "name": "food name",
  "quantity_kg": "estimated quantity in kilograms",
  "expiry_estimate": "approx expiry time assuming room temperature"
}

Do not return anything except JSON.
                    `,
                  },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: cleanBase64,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API error:", errorText);
        throw new Error("Failed to analyze photo");
      }

      const data = await response.json();

      const text =
        (data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts &&
          data.candidates[0].content.parts[0] &&
          data.candidates[0].content.parts[0].text) ||
        "{}";

      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      if (parsed && typeof parsed === "object") {
        setPhotoAnalysisResult(parsed);

        if (parsed.name && !foodDescription) {
          setFoodDescription(String(parsed.name));
        }

        const extraNotes = [];

        if (parsed.quantity_kg) {
          extraNotes.push(`Estimated quantity: ${parsed.quantity_kg}`);

          const match = String(parsed.quantity_kg).match(/[\d.]+/);
          if (match && !quantity) {
            setQuantity(match[0]);
            setQuantityUnit("kg");
          }
        }

        if (parsed.expiry_estimate) {
          extraNotes.push(`Approx expiry: ${parsed.expiry_estimate}`);
        }

        if (extraNotes.length > 0) {
          setFoodNotes((prev) =>
            prev
              ? `${prev}\n\nAI estimate from photo:\n- ${extraNotes.join(
                "\n- "
              )}`
              : `AI estimate from photo:\n- ${extraNotes.join("\n- ")}`
          );
        }
      }
    } catch (error) {
      console.error("Failed to analyze food photo:", error);
      setPhotoAnalysisError(
        (error && error.message) ||
        "Couldn't analyze food photo. You can still fill details manually."
      );
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setPhoto(base64String);
        setPhotoPreview(base64String);
        identifyFoodFromPhoto(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhoto("");
    setPhotoPreview("");
  };

  const handleTakePhoto = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      setCameraStream(stream);
      setShowCamera(true);
    } catch (error) {
      console.error("Error accessing camera:", error);
      alert("Unable to access camera. Please check permissions or use upload instead.");
    }
  };

  const handleCapturePhoto = () => {
    const video = document.getElementById('camera-video');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const base64String = canvas.toDataURL('image/jpeg', 0.8);
    setPhoto(base64String);
    setPhotoPreview(base64String);
    identifyFoodFromPhoto(base64String);
    handleCloseCamera();
  };

  const handleCloseCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  useEffect(() => {
    if (showCamera && cameraStream) {
      const video = document.getElementById('camera-video');
      if (video) {
        video.srcObject = cameraStream;
        video.play();
      }
    }
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera, cameraStream]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const donationData = {
        donorName,
        contactPerson,
        email,
        phone,
        foodType,
        foodDescription,
        quantity: Number(quantity),
        quantityUnit,
        packaging,
        expiryDateTime: new Date(expiryDateTime).toISOString(),
        foodNotes,
        pickupAddress,
        city,
        pincode,
        pickupDateTime: new Date(pickupDateTime).toISOString(),
        pickupInstructions,
        donationPreference,
        photo,
      };

      await donationsAPI.create(donationData);

      // Reset form
      setDonorName("");
      setContactPerson("");
      setEmail("");
      setPhone("");
      setFoodType("");
      setFoodDescription("");
      setQuantity("");
      setQuantityUnit("portions");
      setPackaging("");
      setExpiryDateTime("");
      setFoodNotes("");
      setPickupAddress("");
      setCity("");
      setPincode("");
      setPickupDateTime("");
      setPickupInstructions("");
      setDonationPreference("Any NGO");
      setPhoto("");
      setPhotoPreview("");

      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(null), 6000);
    } catch (error) {
      console.error("Failed to submit donation:", error);
      setSubmitError(error.message || "Failed to submit donation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <h1>Donate Surplus Food 🍱</h1>
      <p className="page-intro">
        Share surplus food so NGOs can collect and distribute it to those in need.
      </p>

      {submitSuccess && (
        <div className="submit-success-banner">
          <span className="submit-success-icon">✓</span>
          <div>
            <strong>Donation submitted!</strong> Your listing is now on the Available Foods page. NGOs can view and request it.
          </div>
        </div>
      )}

      {submitError && (
        <div className="submit-success-banner" style={{ background: "rgba(239, 68, 68, 0.2)", borderColor: "rgba(239, 68, 68, 0.5)", color: "#fecaca" }}>
          <span className="submit-success-icon" style={{ background: "#ef4444" }}>✕</span>
          <div>
            <strong>Error:</strong> {submitError}
          </div>
        </div>
      )}

      <form className="ngo-form ngo-form-detailed" onSubmit={handleSubmit}>


        {/* AI Food Scanner */}
        <section className="ngo-form-section" style={sectionStyle}>
          <h2 className="ngo-form-section-title">
            Smart Scan 📸
          </h2>
          <p style={{ marginBottom: "15px", color: "#94a3b8" }}>
            Use our AI scanner to automatically identify your food!
          </p>

          <FoodScanner onIdentify={(name) => {
            // Auto-fill logic based on AI result
            setFoodDescription(name);

            // Simple mapping logic
            const lowerName = name.toLowerCase();
            if (lowerName.includes("fruit") || lowerName.includes("banana") || lowerName.includes("apple") || lowerName.includes("orange")) setFoodType("Fruits");
            else if (lowerName.includes("vegetable") || lowerName.includes("broccoli") || lowerName.includes("carrot") || lowerName.includes("pepper")) setFoodType("Fresh vegetables");
            else if (lowerName.includes("bread") || lowerName.includes("bakery") || lowerName.includes("pizza") || lowerName.includes("burger")) setFoodType("Packaged food");
            else setFoodType("Cooked meals");

            setFoodNotes(`AI detected: ${name}`);
          }} />
        </section>

        {/* Donor / contact details */}
        <section className="ngo-form-section" style={sectionStyle}>
          <h2 className="ngo-form-section-title">
            Your details
          </h2>
          <label>Donor name or organization *</label>
          <input
            type="text"
            placeholder="e.g. ABC Restaurant / Your name"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            required
          />
          <label>Contact person name *</label>
          <input
            type="text"
            placeholder="Full name"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            required
          />
          <label>Email *</label>
          <input
            type="email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>Phone *</label>
          <input
            type="tel"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </section>

        {/* Food donation details */}
        <section className="ngo-form-section" style={sectionStyle}>
          <h2 className="ngo-form-section-title">
            Food donation details
          </h2>
          <label>Type of food *</label>
          <select
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            <option value="Cooked meals">Cooked meals</option>
            <option value="Dry rations">Dry rations (rice, dal, flour)</option>
            <option value="Fresh vegetables">Fresh vegetables</option>
            <option value="Fruits">Fruits</option>
            <option value="Dairy">Dairy & eggs</option>
            <option value="Packaged food">Packaged food</option>
            <option value="Mixed/Other">Mixed / Other</option>
          </select>
          <label>Food item description *</label>
          <input
            type="text"
            placeholder="e.g. Rice, dal, mixed sabzi, roti"
            value={foodDescription}
            onChange={(e) => setFoodDescription(e.target.value)}
            required
          />
          <div style={rowStyle}>
            <div style={rowItemStyle()}>
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 50"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div style={rowItemStyle()}>
              <label>Unit</label>
              <select
                value={quantityUnit}
                onChange={(e) => setQuantityUnit(e.target.value)}
              >
                <option value="kg">Kg</option>
                <option value="packets">Packets</option>
                <option value="boxes">Boxes</option>
                <option value="portions">Portions</option>
              </select>
            </div>
          </div>
          <label>Packaging (optional)</label>
          <input
            type="text"
            placeholder="e.g. In containers, sealed packets"
            value={packaging}
            onChange={(e) => setPackaging(e.target.value)}
          />
          <label>Best before / Expiry date & time *</label>
          <input
            type="datetime-local"
            value={expiryDateTime}
            onChange={(e) => setExpiryDateTime(e.target.value)}
            required
          />
          <label>Special notes (optional)</label>
          <textarea
            placeholder="e.g. Vegetarian, contains nuts, refrigerate"
            value={foodNotes}
            onChange={(e) => setFoodNotes(e.target.value)}
            rows={2}
          />
        </section>

        {/* Pickup / delivery */}
        <section className="ngo-form-section" style={sectionStyle}>
          <h2 className="ngo-form-section-title">
            Pickup details
          </h2>
          <label>Full pickup address *</label>
          <textarea
            placeholder="Street, area, landmark"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            required
            rows={3}
          />
          <div style={rowStyle}>
            <div style={rowItemStyle("1 1 140px")}>
              <label>City *</label>
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
            <div style={rowItemStyle("0 1 120px")}>
              <label>Pincode *</label>
              <input
                type="text"
                placeholder="Pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
              />
            </div>
          </div>
          <label>Preferred pickup date & time *</label>
          <input
            type="datetime-local"
            value={pickupDateTime}
            onChange={(e) => setPickupDateTime(e.target.value)}
            required
          />
          <label>Instructions for pickup (optional)</label>
          <textarea
            placeholder="e.g. Ring the bell, ask for kitchen"
            value={pickupInstructions}
            onChange={(e) => setPickupInstructions(e.target.value)}
            rows={2}
          />
        </section>

        {/* Preference */}
        <section className="ngo-form-section" style={sectionStyle}>
          <h2 className="ngo-form-section-title">
            Preference (optional)
          </h2>
          <label>Prefer to donate to</label>
          <select
            value={donationPreference}
            onChange={(e) => setDonationPreference(e.target.value)}
          >
            <option value="Any NGO">Any NGO</option>
            <option value="Children / schools">Children / schools</option>
            <option value="Elderly / care homes">Elderly / care homes</option>
            <option value="Disaster relief">Disaster relief</option>
            <option value="Daily feeding programs">Daily feeding programs</option>
          </select>
        </section>

        <button type="submit" className="ngo-form-submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit donation"}
        </button>
      </form>
    </div >
  );
}

export default Donor;
