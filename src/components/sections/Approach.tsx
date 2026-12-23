import { ApproachExplorer } from "@/components/approach/ApproachExplorer";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Approach() {
  return (
    <section id="approach" aria-labelledby="approach-heading" className="section-y relative border-t border-line">
      <div className="shell">
        <SectionHeader
          index="05"
          label="Engineering Approach"
          headingId="approach-heading"
          segments={[{ text: "How I" }, { text: "work.", accent: true }]}
          intro="Three areas, one approach. Pick one to see how the parts connect."
        />
        <ApproachExplorer />
      </div>
    </section>
  );
}
