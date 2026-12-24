"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const stats = [
  { title: "Sales Growth", value: 54, prefix: "", suffix: "%", separator: "" },
  { title: "Production Runs Completed", value: 225, prefix: "+", suffix: "", separator: "" },
  { title: "Projected Sales", value: 50, prefix: "$", suffix: "M", separator: "" },
  { title: "Registered Clients", value: 235403, prefix: "", suffix: "", separator: "," },
  { title: "Client Loyalty", value: 85, prefix: "", suffix: "%", separator: "" },
  { title: "Production Efficiency", value: 4, prefix: "", suffix: "x", separator: "" },
  { title: "Website Traffic", value: 100000, prefix: "", suffix: "", separator: "," },
  { title: "Manufactured Units", value: 45958, prefix: "", suffix: "", separator: "," },
];

const AnimatedCounter = ({ value, prefix, suffix, separator }: { value: number; prefix: string; suffix: string; separator: string }) => {
  const nodeRef = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    if (!nodeRef.current) return;
    
    const obj = { val: 0 };
    gsap.to(obj, {
      val: value,
      duration: 2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: nodeRef.current,
        start: "top 85%",
        once: true,
      },
      onUpdate: () => {
        if (nodeRef.current) {
          let currentVal = Math.round(obj.val).toString();
          if (separator === ",") {
            currentVal = currentVal.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
          }
          nodeRef.current.innerHTML = `${prefix}${currentVal}${suffix}`;
        }
      }
    });
  }, []);

  return <p ref={nodeRef} className="text-2xl md:text-3xl font-bold">{prefix}0{suffix}</p>;
}

const Statistic = () => {
  return (
    <section className="font-lato relative bg-[#082c25] py-20 overflow-hidden">
      {/* background abstract shape */}
      <div className="absolute inset-0 z-0 scale-105 opacity-50 animate-breathing-float">
        <Image
          src="/assets/Statsbg.svg"
          alt="Background Shape"
          className="object-cover object-bottom-left md:object-center"
          fill
          priority
        />
      </div>

      <div className="relative z-10 container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((item, index) => (
          <div
            key={index}
            className="bg-black/35 p-6 rounded shadow text-white flex justify-between flex-col"
          >
            <h4 className="text-sm font-semibold mb-2">{item.title}</h4>
            <AnimatedCounter 
              value={item.value} 
              prefix={item.prefix} 
              suffix={item.suffix} 
              separator={item.separator} 
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Statistic;

