import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../../contexts/AuthContext";
import { addTurf, updateTurf } from "../../services/ownerTurfService";
import { mockTurfs } from "../../services/mockData";
import type { Turf } from "../../types/turf.types";
import "./TurfForm.css";

interface TurfFormData {
  name: string;
  description: string;
  address: string;
  city: string;
  area: string;
  sports: string[];
  amenities: string[];
  hourlyRate: number;
  peakHourMultiplier: number;
  peakHours: string[];
  opensAt: string;
  closesAt: string;
  daysOpen: number[];
  rules: string[];
  images: string[];
  features: {
    parking: boolean;
    washroom: boolean;
    lighting: boolean;
    changeRoom: boolean;
    waterFacility: boolean;
    firstAid: boolean;
  };
}

const TurfForm: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { turfId } = useParams<{ turfId: string }>();
  const isEditMode = !!turfId;

  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [newRule, setNewRule] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TurfFormData>({
    defaultValues: {
      features: {
        parking: false,
        washroom: false,
        lighting: false,
        changeRoom: false,
        waterFacility: false,
        firstAid: false,
      },
      sports: [],
      amenities: [],
      peakHours: [],
      daysOpen: [1, 2, 3, 4, 5, 6, 0], // Default: all days
      rules: [],
      images: [],
    },
  });

  const watchedSports = watch("sports");
  const watchedAmenities = watch("amenities");
  const watchedPeakHours = watch("peakHours");
  const watchedDaysOpen = watch("daysOpen");
  const watchedRules = watch("rules");

  // Available options
  const sportsOptions = [
    "Football",
    "Cricket",
    "Basketball",
    "Tennis",
    "Badminton",
    "Volleyball",
    "Hockey",
  ];
  const amenitiesOptions = [
    "Parking",
    "Washroom",
    "Change Room",
    "First Aid",
    "Water Facility",
    "Lighting",
    "Equipment Rental",
    "Cafeteria",
    "Security",
  ];
  const cities = [
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Chennai",
    "Kolkata",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
    "Kochi",
    "Coimbatore",
  ];
  const timeSlots = Array.from({ length: 17 }, (_, i) => {
    const hour = i + 6; // 6 AM to 10 PM
    return `${hour.toString().padStart(2, "0")}:00`;
  });
  const daysOfWeek = [
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" },
    { value: 0, label: "Sunday" },
  ];

  // Load existing turf data for edit mode
  useEffect(() => {
    if (isEditMode && turfId) {
      const existingTurf = mockTurfs.find((t) => t.id === turfId);
      if (existingTurf) {
        const formData: TurfFormData = {
          name: existingTurf.name,
          description: existingTurf.description,
          address: existingTurf.location.address,
          city: existingTurf.location.city,
          area: existingTurf.location.area,
          sports: existingTurf.sports,
          amenities: existingTurf.amenities,
          hourlyRate: existingTurf.pricing.hourlyRate,
          peakHourMultiplier: existingTurf.pricing.peakHourMultiplier || 1.5,
          peakHours: existingTurf.pricing.peakHours || [],
          opensAt: existingTurf.availability.opensAt,
          closesAt: existingTurf.availability.closesAt,
          daysOpen: existingTurf.availability.daysOpen,
          rules: existingTurf.rules,
          images: existingTurf.images,
          features: existingTurf.features,
        };
        reset(formData);
        setImageUrls(
          existingTurf.images.length > 0 ? existingTurf.images : [""]
        );
      }
    }
  }, [isEditMode, turfId, reset]);

  const handleArrayFieldToggle = (
    fieldName: "sports" | "amenities" | "peakHours" | "daysOpen",
    value: string | number,
    currentArray: any[]
  ) => {
    const newArray = currentArray.includes(value)
      ? currentArray.filter((item) => item !== value)
      : [...currentArray, value];
    setValue(fieldName, newArray);
  };

  const handleImageUrlChange = (index: number, value: string) => {
    const newUrls = [...imageUrls];
    newUrls[index] = value;
    setImageUrls(newUrls);
    setValue(
      "images",
      newUrls.filter((url) => url.trim() !== "")
    );
  };

  const addImageUrl = () => {
    setImageUrls([...imageUrls, ""]);
  };

  const removeImageUrl = (index: number) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls.length > 0 ? newUrls : [""]);
    setValue(
      "images",
      newUrls.filter((url) => url.trim() !== "")
    );
  };

  const addRule = () => {
    if (newRule.trim()) {
      const newRules = [...watchedRules, newRule.trim()];
      setValue("rules", newRules);
      setNewRule("");
    }
  };

  const removeRule = (index: number) => {
    const newRules = watchedRules.filter((_, i) => i !== index);
    setValue("rules", newRules);
  };

  const onSubmit = async (data: TurfFormData) => {
    setIsLoading(true);
    setSubmitError("");

    try {
      const turfData = {
        ownerId: user!.id,
        name: data.name,
        description: data.description,
        location: {
          address: data.address,
          city: data.city,
          area: data.area,
        },
        sports: data.sports,
        amenities: data.amenities,
        images: data.images.filter((url) => url.trim() !== ""),
        pricing: {
          hourlyRate: data.hourlyRate,
          currency: "INR",
          peakHourMultiplier: data.peakHourMultiplier,
          peakHours: data.peakHours,
        },
        availability: {
          opensAt: data.opensAt,
          closesAt: data.closesAt,
          daysOpen: data.daysOpen,
        },
        rules: data.rules,
        features: data.features,
        rating: 4.0, // Default rating for new turfs
        totalReviews: 0,
        isActive: true,
      };

      if (isEditMode && turfId) {
        const success = updateTurf(turfId, turfData);
        if (success) {
          navigate("/owner/turfs");
        } else {
          setSubmitError("Failed to update turf. Please try again.");
        }
      } else {
        addTurf(turfData);
        navigate("/owner/turfs");
      }
    } catch (error) {
      setSubmitError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="turf-form-container">
      <div className="form-header">
        <button onClick={() => navigate("/owner/turfs")} className="back-btn">
          ← Back to Turfs
        </button>
        <h1>{isEditMode ? "Edit Turf" : "Add New Turf"}</h1>
        <p>
          {isEditMode
            ? "Update your turf information"
            : "Create a new turf listing"}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="turf-form">
        {/* Basic Information */}
        <div className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label htmlFor="name">Turf Name *</label>
            <input
              type="text"
              id="name"
              {...register("name", {
                required: "Turf name is required",
                minLength: {
                  value: 3,
                  message: "Name must be at least 3 characters long",
                },
              })}
              className={errors.name ? "error" : ""}
              placeholder="e.g., Green Valley Sports Complex"
            />
            {errors.name && (
              <span className="error-message">{errors.name.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              {...register("description", {
                required: "Description is required",
                minLength: {
                  value: 20,
                  message: "Description must be at least 20 characters long",
                },
              })}
              className={errors.description ? "error" : ""}
              placeholder="Describe your turf, its features, and what makes it special..."
              rows={4}
            />
            {errors.description && (
              <span className="error-message">
                {errors.description.message}
              </span>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="form-section">
          <h2>Location</h2>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City *</label>
              <select
                id="city"
                {...register("city", { required: "City is required" })}
                className={errors.city ? "error" : ""}
              >
                <option value="">Select City</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {errors.city && (
                <span className="error-message">{errors.city.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="area">Area *</label>
              <input
                type="text"
                id="area"
                {...register("area", { required: "Area is required" })}
                className={errors.area ? "error" : ""}
                placeholder="e.g., Andheri West, Koramangala"
              />
              {errors.area && (
                <span className="error-message">{errors.area.message}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Full Address *</label>
            <input
              type="text"
              id="address"
              {...register("address", { required: "Address is required" })}
              className={errors.address ? "error" : ""}
              placeholder="Complete address with landmarks"
            />
            {errors.address && (
              <span className="error-message">{errors.address.message}</span>
            )}
          </div>
        </div>

        {/* Sports & Amenities */}
        <div className="form-section">
          <h2>Sports & Amenities</h2>

          <div className="form-group">
            <label>Sports Available * (Select at least one)</label>
            <div className="checkbox-grid">
              {sportsOptions.map((sport) => (
                <label key={sport} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={watchedSports.includes(sport)}
                    onChange={() =>
                      handleArrayFieldToggle("sports", sport, watchedSports)
                    }
                  />
                  {sport}
                </label>
              ))}
            </div>
            {watchedSports.length === 0 && (
              <span className="error-message">Select at least one sport</span>
            )}
          </div>

          <div className="form-group">
            <label>Amenities</label>
            <div className="checkbox-grid">
              {amenitiesOptions.map((amenity) => (
                <label key={amenity} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={watchedAmenities.includes(amenity)}
                    onChange={() =>
                      handleArrayFieldToggle(
                        "amenities",
                        amenity,
                        watchedAmenities
                      )
                    }
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Features</label>
            <div className="checkbox-grid">
              {Object.entries({
                parking: "Parking",
                washroom: "Washroom",
                lighting: "Lighting",
                changeRoom: "Change Room",
                waterFacility: "Water Facility",
                firstAid: "First Aid",
              }).map(([key, label]) => (
                <label key={key} className="checkbox-label">
                  <input
                    type="checkbox"
                    {...register(
                      `features.${key as keyof TurfFormData["features"]}`
                    )}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="form-section">
          <h2>Pricing</h2>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="hourlyRate">Hourly Rate (₹) *</label>
              <input
                type="number"
                id="hourlyRate"
                {...register("hourlyRate", {
                  required: "Hourly rate is required",
                  min: {
                    value: 100,
                    message: "Minimum rate is ₹100",
                  },
                  max: {
                    value: 10000,
                    message: "Maximum rate is ₹10,000",
                  },
                })}
                className={errors.hourlyRate ? "error" : ""}
                placeholder="500"
              />
              {errors.hourlyRate && (
                <span className="error-message">
                  {errors.hourlyRate.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="peakHourMultiplier">Peak Hour Multiplier</label>
              <input
                type="number"
                step="0.1"
                id="peakHourMultiplier"
                {...register("peakHourMultiplier", {
                  min: {
                    value: 1,
                    message: "Multiplier must be at least 1",
                  },
                  max: {
                    value: 3,
                    message: "Multiplier cannot exceed 3",
                  },
                })}
                className={errors.peakHourMultiplier ? "error" : ""}
                placeholder="1.5"
              />
              {errors.peakHourMultiplier && (
                <span className="error-message">
                  {errors.peakHourMultiplier.message}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Peak Hours (Select multiple)</label>
            <div className="checkbox-grid">
              {timeSlots
                .filter((time) => parseInt(time) >= 17 && parseInt(time) <= 22)
                .map((time) => (
                  <label key={time} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={watchedPeakHours.includes(time)}
                      onChange={() =>
                        handleArrayFieldToggle(
                          "peakHours",
                          time,
                          watchedPeakHours
                        )
                      }
                    />
                    {time}
                  </label>
                ))}
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="form-section">
          <h2>Availability</h2>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="opensAt">Opens At *</label>
              <select
                id="opensAt"
                {...register("opensAt", {
                  required: "Opening time is required",
                })}
                className={errors.opensAt ? "error" : ""}
              >
                <option value="">Select Time</option>
                {timeSlots.slice(0, 12).map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              {errors.opensAt && (
                <span className="error-message">{errors.opensAt.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="closesAt">Closes At *</label>
              <select
                id="closesAt"
                {...register("closesAt", {
                  required: "Closing time is required",
                })}
                className={errors.closesAt ? "error" : ""}
              >
                <option value="">Select Time</option>
                {timeSlots.slice(8).map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              {errors.closesAt && (
                <span className="error-message">{errors.closesAt.message}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Days Open * (Select at least one)</label>
            <div className="checkbox-grid">
              {daysOfWeek.map((day) => (
                <label key={day.value} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={watchedDaysOpen.includes(day.value)}
                    onChange={() =>
                      handleArrayFieldToggle(
                        "daysOpen",
                        day.value,
                        watchedDaysOpen
                      )
                    }
                  />
                  {day.label}
                </label>
              ))}
            </div>
            {watchedDaysOpen.length === 0 && (
              <span className="error-message">Select at least one day</span>
            )}
          </div>
        </div>

        {/* Images */}
        <div className="form-section">
          <h2>Images</h2>

          <div className="form-group">
            <label>Image URLs (Add high-quality images of your turf)</label>
            {imageUrls.map((url, index) => (
              <div key={index} className="image-input-row">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleImageUrlChange(index, e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="image-input"
                />
                {imageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImageUrl(index)}
                    className="remove-image-btn"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addImageUrl}
              className="add-image-btn"
            >
              + Add Another Image
            </button>
          </div>
        </div>

        {/* Rules */}
        <div className="form-section">
          <h2>Rules & Regulations</h2>

          <div className="form-group">
            <label>Add Rules</label>
            <div className="rules-input-section">
              <div className="rule-input-row">
                <input
                  type="text"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="Enter a rule or regulation"
                  className="rule-input"
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addRule())
                  }
                />
                <button
                  type="button"
                  onClick={addRule}
                  className="add-rule-btn"
                  disabled={!newRule.trim()}
                >
                  Add Rule
                </button>
              </div>

              {watchedRules.length > 0 && (
                <div className="rules-list">
                  {watchedRules.map((rule, index) => (
                    <div key={index} className="rule-item">
                      <span>{rule}</span>
                      <button
                        type="button"
                        onClick={() => removeRule(index)}
                        className="remove-rule-btn"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="form-actions">
          {submitError && <div className="error-message">{submitError}</div>}

          <div className="action-buttons">
            <button
              type="button"
              onClick={() => navigate("/owner/turfs")}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                watchedSports.length === 0 ||
                watchedDaysOpen.length === 0
              }
              className="submit-btn"
            >
              {isLoading
                ? isEditMode
                  ? "Updating..."
                  : "Creating..."
                : isEditMode
                ? "Update Turf"
                : "Create Turf"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TurfForm;
