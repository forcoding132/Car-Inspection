import { Router } from "express";

const router = Router();

const PACKAGES = [
  {
    id: "basic",
    name: "Basic Wash",
    description: "Exterior hand wash and rinse, tire cleaning, and window wipe-down.",
    price: 30,
    duration: "45 min",
    features: ["Exterior hand wash", "Tire & rim cleaning", "Window cleaning", "Air freshener"],
  },
  {
    id: "standard",
    name: "Standard Detail",
    description: "Full exterior detail plus interior vacuum, wipe-down, and conditioning.",
    price: 60,
    duration: "2 hours",
    features: [
      "Full exterior detail",
      "Interior vacuum",
      "Dashboard & trim wipe-down",
      "Leather conditioning",
      "Window cleaning (in & out)",
      "Tire shine",
    ],
  },
  {
    id: "premium",
    name: "Premium Detail",
    description: "Complete deep clean inside and out. Paint decontamination and ceramic coat prep.",
    price: 100,
    duration: "4 hours",
    features: [
      "Everything in Standard",
      "Clay bar treatment",
      "Paint decontamination",
      "Engine bay cleaning",
      "Carpet shampoo",
      "Odor elimination",
      "Ceramic coat prep",
    ],
  },
];

router.get("/", (req, res) => {
  res.json(PACKAGES);
});

export default router;
