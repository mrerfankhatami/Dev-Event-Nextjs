import Image from "next/image";
import Link from "next/link";

interface props {
  title: string;
  image: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

function EventCard({ title, image, slug, location, date, time }: props) {
  return (
    <Link href={`/events/${slug}`} id="event-card">
      {/* <Image
        src={image}
        alt={title}
        width={410}
        height={300}
        className="poster"
      /> */}
      <p className="title">{title}</p>
      <div className="flex flex-row gap-2 ">
        <Image src={"/mode.svg"} alt="location logo" width={14} height={14} />
        <p>{location}</p>
      </div>

      <div className="datetime">
        <div>
          <Image src={"/calendar.svg"} alt="date" width={14} height={14} />
          <p>{date}</p>
        </div>

        <div>
          <Image src={"/clock.svg"} alt="time" width={14} height={14} />
          <p>{time}</p>
        </div>
      </div>
    </Link>
  );
}

export default EventCard;
