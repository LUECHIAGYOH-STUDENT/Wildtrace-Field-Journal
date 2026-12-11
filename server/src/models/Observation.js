import mongoose from "mongoose";

export const habitats = Object.freeze([
  "Woodland",
  "Coast",
  "Grassland",
  "Wetland",
  "Urban",
  "Other",
]);

const observationSchema = new mongoose.Schema(
  {
    commonName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    scientificName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    habitat: {
      type: String,
      required: true,
      enum: habitats,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    dateObserved: {
      type: Date,
      required: true,
    },
    count: {
      type: Number,
      required: true,
      min: 1,
      max: 10000,
      validate: Number.isInteger,
    },
    confidence: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: Number.isInteger,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 600,
      default: "",
    },
  },
  { timestamps: true, versionKey: false },
);

observationSchema.index({ dateObserved: -1 });
observationSchema.index({ habitat: 1, dateObserved: -1 });
observationSchema.index({ commonName: 1 });

const Observation =
  mongoose.models.Observation ??
  mongoose.model("Observation", observationSchema);

export default Observation;
