import guitar from "../courses/artph360/images/guitar-960.webp";
import guitarSmall from "../courses/artph360/images/guitar-480.webp";

export type FeaturedProject = {
  id: string; category: string; title: string; summary: string; contribution: string;
  tags: string[]; href: string; image: string; smallImage?: string; alt: string; caption: string;
};

export const featuredProjects: FeaturedProject[] = [
  {
    id: "sol", category: "Senior capstone / Team project",
    title: "Spring of Life Church App",
    summary: "A mobile application and administrative workflow for a local church, built around announcements, events and inventory.",
    contribution: "My work includes inventory availability, notification preferences, testing and documentation.",
    tags: ["React Native", "TypeScript", "Supabase"],
    href: "/course/csc193a/assignment/sol",
    image: "/featured/sol-workflow.svg",
    alt: "Illustration of a mobile inventory request, staff review and updated availability connected to a database.",
    caption: "Workflow illustration · fictional sample data",
  },
  {
    id: "gpu", category: "Computer science / Interactive demonstration",
    title: "How a GPU filters a photograph",
    summary: "Explore image convolution one pixel at a time through an interactive reconstruction of my parallel programming coursework.",
    contribution: "A bridge between computer science and photography: sampling windows, kernels and output pixels.",
    tags: ["C++", "CUDA", "Image processing"],
    href: "/course/csc163/assignment/convolution",
    image: "/featured/gpu-convolution.svg",
    alt: "Illustrative pixel grid with a highlighted five by five sampling window, filter kernel and resulting pixel.",
    caption: "Concept illustration · no benchmark claim",
  },
  {
    id: "photography", category: "Photography / Selected work",
    title: "Light takes shape.",
    summary: "Nine original studio-lighting artworks exploring surface, reflections, product arrangement and nighttime imagery.",
    contribution: "Part of my photography collection across film, digital imagery and studio lighting.",
    tags: ["Studio lighting", "Photography", "Visual composition"],
    href: "/course/artph360", image: guitar, smallImage: guitarSmall,
    alt: "A guitar suspended above a chair, boots and patterned clothing against a vivid red backdrop.",
    caption: "Original coursework · selected photograph",
  },
];
