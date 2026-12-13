import {
  model,
  models,
  Schema,
  Types,
  type HydratedDocument,
  type Model,
} from "mongoose";
import { Event } from "./event.model";

export interface BookingAttrs {
  eventId: Types.ObjectId;
  email: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type BookingDocument = HydratedDocument<BookingAttrs>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new Schema<BookingAttrs>(
  {
    // Indexed because bookings are almost always queried by event.
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value: string): boolean => EMAIL_PATTERN.test(value),
        message: "Invalid email address.",
      },
    },
  },
  { timestamps: true },
);

bookingSchema.pre("save", async function () {
  // Reject bookings that reference an event that does not exist.
  const eventExists = await Event.exists({ _id: this.eventId });
  if (!eventExists) {
    throw new Error(`Event "${this.eventId.toString()}" does not exist.`);
  }
});

export const Booking: Model<BookingAttrs> =
  (models.Booking as Model<BookingAttrs> | undefined) ??
  model<BookingAttrs>("Booking", bookingSchema);

export default Booking;
