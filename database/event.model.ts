import {
  model,
  models,
  Schema,
  type HydratedDocument,
  type Model,
} from "mongoose";

export interface EventAttrs {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export type EventDocument = HydratedDocument<EventAttrs>;

const nonEmptyArray = {
  validator: (value: string[]): boolean =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => item.trim().length > 0),
  message: "Must be a non-empty array of non-empty strings.",
};

const eventSchema = new Schema<EventAttrs>(
  {
    title: { type: String, required: true, trim: true },
    // Generated in the pre-save hook, so it is not required at validation time.
    slug: { type: String, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    mode: { type: String, required: true, trim: true },
    audience: { type: String, required: true, trim: true },
    agenda: { type: [String], required: true, validate: nonEmptyArray },
    organizer: { type: String, required: true, trim: true },
    tags: { type: [String], required: true, validate: nonEmptyArray },
  },
  { timestamps: true },
);

eventSchema.index({ slug: 1 }, { unique: true });

// Converts a title into a URL-friendly, lowercase, hyphenated slug.
function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `event-${Date.now()}`;
}

// Normalizes any parseable date to an ISO date string (YYYY-MM-DD).
function normalizeDate(value: string): string {
  const trimmed = value.trim();

  // Date-only input is treated as a calendar date, independent of timezone.
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    const utc = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

    // Reject rollover dates such as 2025-02-30 that JS silently accepts.
    if (
      utc.getUTCFullYear() !== Number(year) ||
      utc.getUTCMonth() !== Number(month) - 1 ||
      utc.getUTCDate() !== Number(day)
    ) {
      throw new Error(`Invalid date: "${value}".`);
    }

    return trimmed;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: "${value}".`);
  }

  // Explicitly zoned input is formatted in UTC; otherwise use local components
  // so human-readable dates keep their calendar day on any server timezone.
  const zoned = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const year = zoned ? parsed.getUTCFullYear() : parsed.getFullYear();
  const month = (zoned ? parsed.getUTCMonth() : parsed.getMonth()) + 1;
  const day = zoned ? parsed.getUTCDate() : parsed.getDate();

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Normalizes "9:30", "09:30", "9:30 PM" and "14:30:00" to 24-hour "HH:mm".
function normalizeTime(value: string): string {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i.exec(value.trim());
  if (!match) {
    throw new Error(`Invalid time: "${value}". Use HH:mm or h:mm AM/PM.`);
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toLowerCase();

  if (minutes > 59) {
    throw new Error(`Invalid time: "${value}".`);
  }

  if (meridiem) {
    if (hours < 1 || hours > 12) {
      throw new Error(`Invalid time: "${value}".`);
    }
    if (meridiem === "pm" && hours !== 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
  } else if (hours > 23) {
    throw new Error(`Invalid time: "${value}".`);
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

eventSchema.pre("save", function () {
  // Rebuild the slug only when the title is new or has changed.
  if (this.isNew || this.isModified("title")) {
    this.slug = slugify(this.title);
  }

  // Always normalize so stored date/time stay consistent regardless of input.
  this.date = normalizeDate(this.date);
  this.time = normalizeTime(this.time);
});

export const Event: Model<EventAttrs> =
  (models.Event as Model<EventAttrs> | undefined) ??
  model<EventAttrs>("Event", eventSchema);

export default Event;
