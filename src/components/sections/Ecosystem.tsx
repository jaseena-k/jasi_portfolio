import { EcosystemExplorer } from "@/components/ecosystem/EcosystemExplorer";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Ecosystem() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="section-y relative border-t border-line">
      <div className="shell">
        {/* The explorer renders the heading so it can stay pinned above the layers while they open on scroll. */}
        <EcosystemExplorer
          heading={
            <SectionHeader
              index="02"
              label="Technology Ecosystem"
              headingId="skills-heading"
              segments={[{ text: "My tech" }, { text: "stack.", accent: true }]}
              intro="Pick a layer to see its tools and how it connects to the rest."
            />
          }
        />
      </div>
    </section>
  );
}
