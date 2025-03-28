"use client";

import work1 from "@/public/selected-works/1.jpg";
import work2 from "@/public/selected-works/2.jpg";
import work3 from "@/public/selected-works/3.jpg";
import work4 from "@/public/selected-works/4.jpg";
import work5 from "@/public/selected-works/5.jpg";
import work6 from "@/public/selected-works/6.jpg";
import work7 from "@/public/selected-works/7.jpg";
import work8 from "@/public/selected-works/8.jpg";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP, Observer, ScrollTrigger, Flip);

const works = [
  {
    src: work1,
    alt: "work1",
    paddingInline: "32px",
    top: "25%",
    y: "-25%",
  },
  {
    src: work2,
    alt: "work2",
    paddingInline: "160px",
    top: "100%",
    y: "-100%",
  },
  {
    src: work3,
    alt: "work3",
    paddingInline: "80px",
  },
  {
    src: work4,
    alt: "work4",
    paddingInline: "160px",
    top: "50%",
    y: "-50%",
  },
  {
    src: work5,
    alt: "work5",
    paddingInline: "80px",
    top: "100%",
    y: "-100%",
  },
  {
    src: work6,
    alt: "work6",
    paddingInline: "32px",
    top: "50%",
    y: "-50%",
  },
  {
    src: work7,
    alt: "work7",
    paddingInline: "160px",
  },
  {
    src: work8,
    alt: "work8",
    paddingInline: "80px",
    top: "100%",
    y: "-100%",
  },
];

export default function Home() {
  const slider = useRef<HTMLDivElement>(null);
  const slides = useRef<HTMLDivElement[]>([]);
  const imageWrappers = useRef<HTMLDivElement[]>([]);
  let loop = useRef<GSAPTimeline | null>(null);

  const [imagesLoaded, setImagesLoaded] = useState(0);
  const totalImages = works.length;
  const handleImageLoad = () => {
    setImagesLoaded((prev) => {
      const newCount = prev + 1;

      if (newCount === totalImages) {
        imageWrappers.current.forEach((imageWrapper) => {
          gsap.to(imageWrapper, {
            opacity: 1,
            duration: 0.5,
            ease: "power1.in",
          });
          loop.current?.progress(0.15);
          gsap.to(loop.current, {
            progress: 0,
            duration: 0.5,
          });
        });
      }
      return newCount;
    });
  };

  useEffect(() => {
    loop.current = horizontalLoop(slides.current, {
      // speed: 0.1,
      repeat: -1,
      paused: false,
    });
    loop.current.timeScale(0);

    let velocity = 0;
    let targetVelocity = 0;
    let holdTimeout: NodeJS.Timeout | null = null;
    let state: { top: number; y: number; paddingInline: number }[] =
      imageWrappers.current.map(() => ({
        top: 0,
        y: 0,
        paddingInline: 0,
      }));

    imageWrappers.current.forEach((imageWrapper, index) => {
      gsap.set(imageWrapper, {
        // opacity: 0,
        top: works[index].top,
        y: works[index].y,
        paddingLeft: works[index].paddingInline,
        paddingRight: works[index].paddingInline,
      });
    });

    // Observer for detecting scroll and updating velocity
    const observer = Observer.create({
      target: slider.current,
      type: "wheel,touch,pointer",
      onChange: (self) => {
        if (self.event.type === "pointermove") {
          // Reverse direction and lower multiplier for dragging
          targetVelocity += -self.deltaX * 0.00002;
        } else {
          // Keep original behavior for wheel and touch
          targetVelocity += (self.deltaX || self.deltaY) * 0.0002;
        }
      },
      onPress: (self) => {
        holdTimeout = setTimeout(() => {
          imageWrappers.current.forEach((imageWrapper, index) => {
            state![index].top = gsap.getProperty(imageWrapper, "top") as number;
            state![index].y = gsap.getProperty(imageWrapper, "y") as number;
            state![index].paddingInline = gsap.getProperty(
              imageWrapper,
              "paddingInline"
            ) as number;

            gsap.to(imageWrapper, {
              top: "50%",
              y: "-50%",
              padding: "0px 16px",
              duration: 0.5,
              ease: "sine.inOut",
            });
          });

          console.log(state);
        }, 700);
      },
      onRelease: (self) => {
        if (holdTimeout) clearTimeout(holdTimeout);

        imageWrappers.current.forEach((imageWrapper, index) => {
          gsap.to(imageWrapper, {
            top: state![index].top + "%",
            y: state![index].y + "%",
            paddingLeft: state![index].paddingInline,
            paddingRight: state![index].paddingInline,
            duration: 0.5,
            ease: "sine.inOut",
          });
        });
      },
      wheelSpeed: 0.1, // Adjust scroll responsiveness
      preventDefault: true, // Prevent default scrolling behavior
    });
    const updateLoop = () => {
      // Smooth velocity interpolation using gsap.utils.interpolate
      velocity = gsap.utils.interpolate(velocity, targetVelocity, 0.1); // Adjust 0.1 for more smoothness

      if (Math.abs(velocity) > 0.0001) {
        loop.current?.progress((loop.current?.progress() + velocity) % 1); // Move smoothly through progress
        targetVelocity *= 0.95; // Apply smoother friction to velocity decay
      } else {
        velocity = 0; // Stop when velocity is negligible
      }
    };
    gsap.ticker.add(updateLoop);

    return () => {
      gsap.ticker.remove(updateLoop);
      observer?.kill();
    };
  }, []);

  return (
    <div className="h-screen font-[family-name:var(--font-geist-sans)] cursor-grab active:cursor-grabbing">
      <div
        ref={slider}
        className="grid grid-flow-col auto-cols-[32vw] w-min h-full"
      >
        {works.map((work, index) => (
          <div
            key={work.alt}
            ref={(slide) => {
              slides.current[index] = slide!;
            }}
            className="py-[7.5rem] select-none pointer-events-none"
          >
            <div
              ref={(imageWrapper) => {
                imageWrappers.current[index] = imageWrapper!;
              }}
              className="opacity-0 relative flex flex-col"
            >
              <Image
                src={work.src}
                alt={work.alt}
                placeholder="blur"
                className="aspect-[16/10] object-cover cursor-pointer"
                priority
                onLoadingComplete={handleImageLoad}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function horizontalLoop(items: HTMLDivElement[], config: any) {
  items = gsap.utils.toArray(items);
  config = config || {};

  let tl = gsap.timeline({
    repeat: config.repeat,
    paused: config.paused,
    defaults: { ease: "linear" },
    onReverseComplete: () => {
      tl.totalTime(tl.rawTime() + tl.duration() * 100);
    },
  });
  let length: number = items.length;
  let startX: number = items[0].offsetLeft;
  let times: number[] = [];
  let widths: number[] = [];
  let xPercents: number[] = [];
  let curIndex: number = 0;
  let pixelsPerSecond: number = (config.speed || 1) * 100;
  let snap =
    config.snap === false
      ? (v: number) => v
      : gsap.utils.snap(config.snap || 1);
  let totalWidth: number;
  let curX: number;
  let distanceToStart: number;
  let distanceToLoop: number;
  let item;
  let i: number;

  gsap.set(items, {
    xPercent: (i, el) => {
      let w = (widths[i] = parseFloat(
        gsap.getProperty(el, "width", "px") as string
      ));
      xPercents[i] = snap(
        (parseFloat(gsap.getProperty(el, "x", "px") as string) / w) * 100 +
          parseFloat(gsap.getProperty(el, "xPercent") as string)
      );
      return xPercents[i];
    },
  });

  gsap.set(items, { x: 0 });

  totalWidth =
    items[length - 1].offsetLeft +
    (xPercents[length - 1] / 100) * widths[length - 1] -
    startX +
    items[length - 1].offsetWidth *
      parseFloat(gsap.getProperty(items[length - 1], "scaleX") as string) +
    (parseFloat(config.paddingRight) || 0);

  for (i = 0; i < length; i++) {
    item = items[i];
    curX = (xPercents[i] / 100) * widths[i];
    distanceToStart = item.offsetLeft + curX - startX;
    distanceToLoop =
      distanceToStart +
      widths[i] * parseFloat(gsap.getProperty(item, "scaleX") as string);
    tl.to(
      item,
      {
        xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
        duration: distanceToLoop / pixelsPerSecond,
      },
      0
    )
      .fromTo(
        item,
        {
          xPercent: snap(
            ((curX - distanceToLoop + totalWidth) / widths[i]) * 100
          ),
        },
        {
          xPercent: xPercents[i],
          duration:
            (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
          immediateRender: false,
        },
        distanceToLoop / pixelsPerSecond
      )
      .add("label" + i, distanceToStart / pixelsPerSecond);

    times[i] = distanceToStart / pixelsPerSecond;
  }

  // tl.next = (vars) => toIndex(curIndex + 1, vars);
  // tl.previous = (vars) => toIndex(curIndex - 1, vars);
  tl.current = () => curIndex;
  // tl.toIndex = (index, vars) => toIndex(index, vars);
  tl.times = times;
  tl.progress(1, true).progress(0, true); // pre-render for performance
  if (config.reversed) {
    // tl.vars.onReverseComplete();
    tl.reverse();
  }
  return tl;
}
