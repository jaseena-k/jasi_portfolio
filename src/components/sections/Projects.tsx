import { ProjectsGrid } from "@/components/projects/ProjectsGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="section-y relative border-t border-line">
      <div className="shell">
        <SectionHeader
          index="04"
          label="Selected Projects"
          headingId="projects-heading"
          segments={[{ text: "Selected" }, { text: "projects.", accent: true }]}
          intro="Three projects. Open a card for the details, previews and my contributions."
        />
        <ProjectsGrid />
      </div>
    </section>
  );
}
