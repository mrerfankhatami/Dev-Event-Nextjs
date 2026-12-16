import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { EventAttrs } from "@/database";
import { cacheLife } from "next/cache";
import { title } from "process";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const page = async () => {
  "use cache";
  cacheLife("minutes");
  const response = await fetch(`${baseUrl}/api/events`);
  const { events } = await response.json();
  console.log(events);
  return (
    <section>
      <h1 className="text-center">
        The Hub for Every Dev <br /> Event You Can't miss
      </h1>
      <p className="text-center mt-5">
        Hacktons, Meetups, Conferences, All in one place
      </p>

      <ExploreBtn />

      <div className="mt-20 space-y-7 ">
        <h3>Featured Events</h3>

        <ul className="events">
          {events &&
            events.length > 0 &&
            events.map((event: EventAttrs) => (
              <li key={event.title}>
                <EventCard {...event} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
};

export default page;
