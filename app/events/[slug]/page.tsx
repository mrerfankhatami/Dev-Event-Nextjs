import BookingEvent from "@/components/BookingEvent";
import EventCard from "@/components/EventCard";
import { EventAttrs } from "@/database";
import { getSimilarEventBySlug } from "@/lib/actions/event.action";
import { cacheLife } from "next/cache";
import Image from "next/image";
import { notFound } from "next/navigation";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const EventAgenda = ({ agendaItems }: { agendaItems: string[] }) => (
  <div className="agenda  m-4">
    <h3>Agenda</h3>
    <ul>
      {agendaItems.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);
const EventDetailItem = ({
  icon,
  alt,
  label,
}: {
  icon: string;
  alt: string;
  label: string;
}) => (
  <div className="flex-row-gap-2 items-center">
    {/* <Image src={icon} alt={alt} width={17} height={17} /> */}
    <p>{label}</p>
  </div>
);

const EventTag = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-row gap-1.5 flex-wrap  m-4">
    {tags.map((tag) => (
      <div className="pill" key={tag}>
        {tag}
      </div>
    ))}
  </div>
);

const booking = 10;

const EventDetailPage = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  "use cache";
  cacheLife("hours");
  const { slug } = await params;

  const similarEvent: EventAttrs[] = await getSimilarEventBySlug(slug);

  const request = await fetch(`${baseUrl}/api/events/${slug}`);
  const {
    event: {
      id,
      description,
      image,
      overview,
      date,
      time,
      location,
      mode,
      agenda,
      audience,
      tags,
      organizer,
    },
  } = await request.json();

  if (!description) return notFound();
  return (
    <div>
      <section id="event">
        <div className="header">
          <h1>Event Description</h1>
          <p>{description}</p>
        </div>
        <div className="details">
          {/* left side */}
          <div className="content">
            {/* <Image
              src={image}
              alt="Event Banner"
              width={800}
              height={800}
              className="banner"
            /> */}

            <section className="flex-col-gap-2  m-4">
              <h3>Overview</h3>
              <p>{overview}</p>
            </section>

            <section className="flex-col-gap-2  m-4">
              <h3>Event Details</h3>
              <EventDetailItem
                icon="/public/mode.svg"
                alt="calender"
                label={date}
              />
              <EventDetailItem
                icon="/public/mode.svg"
                alt="clock"
                label={time}
              />
              <EventDetailItem
                icon="/public/mode.svg"
                alt="loc"
                label={location}
              />
              <EventDetailItem
                icon="/public/mode.svg"
                alt="mode"
                label={mode}
              />
              <EventDetailItem
                icon="/public/mode.svg"
                alt="calender"
                label={audience}
              />

              <EventAgenda agendaItems={agenda} />

              <section className="flex-col-gap-2 m-4">
                <h3>About The Organizer</h3>
                <p>{organizer}</p>
              </section>

              <EventTag tags={tags} />
            </section>
          </div>

          {/* right side | booking */}
          <aside className="booking">
            <div className="signup-card">
              <h3>Book Your Spot</h3>
              {booking > 0 ? (
                <p className="text-sm">
                  Join {booking} people who have booked their spot!
                </p>
              ) : (
                <p className="text-sm">Be the first to book your spot</p>
              )}
              <BookingEvent eventId={id} slug={slug} />
            </div>
          </aside>
        </div>

        <div className="flex-w-full flex-col gap-4 pt-20 ">
          <h2>Similar Events</h2>
          <div className="events">
            {similarEvent.length > 0 ? (
              similarEvent.map((event: EventAttrs) => {
                return <EventCard key={event.slug} {...event} />;
              })
            ) : (
              <p> no event was fetched</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default EventDetailPage;
