"use client";

import Image from "next/image";

function ExploreBtn() {
  return (
    <div>
      <button
        type="button"
        id="explore-btn"
        className="mt-7 mx-auto"
        onClick={() => console.log("hello")}
      >
        <a href="#events">
          Explore Events
          <Image
            alt="arrow Icon"
            src={"/calendar.svg"}
            width={24}
            height={24}
          />
        </a>
      </button>
    </div>
  );
}

export default ExploreBtn;
