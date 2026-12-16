import connectToDatabase from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import { Event } from "@/database/event.model";
import {
  v2 as cloudinary,
  UploadApiErrorResponse,
  UploadApiResponse,
} from "cloudinary";
import { resolve } from "path";
import { error } from "console";

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();
    let event;

    try {
      event = Object.fromEntries(formData.entries());
    } catch (e) {
      console.log(e);
      return NextResponse.json(
        { message: "Invalid Json Data Format" },
        { status: 400 },
      );
    }

    let tags = JSON.parse(formData.get("tags") as string);
    let agenda = JSON.parse(formData.get("agenda") as string);

    //     const file = formData.get("image") as File;
    //     if (!file) {
    //       return NextResponse.json(
    //         { message: "Image File Is required" },
    //         { status: 400 },
    //       );
    //     }

    //     const arrayBuffer = await file.arrayBuffer();
    //     const buffer = Buffer.from(arrayBuffer);

    //     const uploadResult = await new Promise((res, rej) => {
    //       cloudinary.uploader
    //         .upload_stream(
    //           { resource_type: "image", folder: "devEvent" },
    //           (error, result: any) => {
    //             if (error) return rej(error);
    //             resolve(result);
    //           },
    //         )
    //         .end(buffer);
    //     });

    //     event.image = (uploadResult as { secure_Url: string }).secure_Url;

    const createEvent = await Event.create({
      ...event,
      tags: tags,
      agenda: agenda,
    });
    return NextResponse.json(
      { message: "Event Created Successfully", event: createEvent },
      { status: 201 },
    );
  } catch (e) {
    console.log(e);
    return NextResponse.json(
      {
        message: "Event Creation Failed",
        error: e instanceof Error ? e.message : "unknown",
      },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const events = await Event.find().sort({ createdAt: -1 });

    return NextResponse.json(
      { message: "Event Fetched Successfully", events: events },
      { status: 200 },
    );
  } catch (e) {
    return NextResponse.json(
      { message: "Event fetching failed", error: e },
      { status: 500 },
    );
  }
}
