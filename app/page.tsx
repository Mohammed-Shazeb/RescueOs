import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package, BellRing, HandHeart, UsersRound } from "lucide-react";
import { Brand } from "../components/ui";

const steps = [
  { title: "Spot the gap", copy: "See which pickup lost its volunteer and when the window closes.", Icon: BellRing },
  { title: "Find backup", copy: "Choose someone who’s nearby and can carry the load.", Icon: UsersRound },
  { title: "Keep the pickup on", copy: "Put a name back on the route before the kitchen closes.", Icon: HandHeart },
];

export default function Home() {
  return (
    <div className="site-wrap">
      <header className="site-header flex items-center justify-between">
        <Brand />
        <span className="eyebrow site-edition"><span aria-hidden="true" /> Campus food rescue</span>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow hero-kicker"><span aria-hidden="true" /> The coordinator’s desk</p>
            <h1 id="hero-title" className="hero-title">Good food.<br /><em>Still on time.</em></h1>
            <p className="hero-description">
              When a volunteer cancels, RescueOS helps campus food rescue coordinators find a backup before the pickup window closes.
            </p>
            <Link href="/demo?tour=recovery" className="button button-primary hero-action">
              Try the demo <ArrowRight aria-hidden="true" size={19} />
            </Link>
          </div>
          <figure className="hero-figure">
            <div className="hero-photo">
              <Image
                src="/food-handoff.webp"
                alt="A dining worker holding a crate of greens, tomatoes, and bread"
                fill
                preload
                unoptimized
                sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1439px) 45vw, 588px"
              />
              <span className="photo-index eyebrow" aria-hidden="true">Fig. 01</span>
            </div>
            <figcaption className="photo-caption eyebrow flex justify-between gap-4">
              <span>The campus handoff</span>
              <span>Dining hall → Community pantry</span>
            </figcaption>
            <div className="handoff-route" aria-label="Food travels from the dining hall through a volunteer to the community pantry">
              <div><Package size={19} aria-hidden="true" /><strong>Dining hall</strong><span>40 meals ready</span></div>
              <ArrowRight size={18} aria-hidden="true" />
              <div><UsersRound size={19} aria-hidden="true" /><strong>Volunteer</strong><span>A careful handoff</span></div>
              <ArrowRight size={18} aria-hidden="true" />
              <div><HandHeart size={19} aria-hidden="true" /><strong>Community pantry</strong><span>Food reaches people</span></div>
            </div>
          </figure>
        </section>

        <section className="recovery" aria-labelledby="recovery-title">
          <h2 id="recovery-title" className="eyebrow">The recovery loop</h2>
          <ol className="recovery-steps grid md:grid-cols-3">
            {steps.map(({ title, copy, Icon }, index) => (
              <li key={title} className="recovery-step">
                <div className="step-heading flex items-center gap-3">
                  <span className="step-icon"><Icon size={19} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <span className="step-index eyebrow">0{index + 1}</span>
                </div>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="site-footer eyebrow"><span>RescueOS</span><span>For campus food rescue teams</span></footer>
    </div>
  );
}

