import type { Metadata } from "next";
import { CoordinatorDesk } from "./coordinator-desk";

export const metadata: Metadata = {
  title: "Coordinator desk",
  description: "A sample shift for a campus food rescue coordinator.",
};

export default function DemoPage() {
  return <CoordinatorDesk />;
}
