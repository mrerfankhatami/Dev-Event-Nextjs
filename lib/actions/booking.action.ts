"use server";

import BookingEvent from "@/components/BookingEvent";
import connectToDatabase from "../mongodb";
import { Booking } from "@/database";

export const createBooking = async ({
  eventId,
  slug,
  email,
}: {
  eventId: string;
  slug: string;
  email: string;
}) => {
  try {
    await connectToDatabase();
    const booking = await Booking.create({ eventId, email });

    return { success: true };
  } catch (error) {
    console.log("create booking failed");
    return { success: false };
  }
};
