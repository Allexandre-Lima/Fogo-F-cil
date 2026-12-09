"use client";
// GSAP is registered once, on the client only (never during server render).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
  CustomEase.create("out", "0.23, 1, 0.32, 1");     // everything that enters or leaves
  CustomEase.create("inOut", "0.77, 0, 0.175, 1");  // the bag moving on screen
}

export { gsap, ScrollTrigger, useGSAP };
