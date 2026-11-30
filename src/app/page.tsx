import { ProjectStage } from "@/components/projects/project-stage";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <div className="relative flex h-dvh flex-col">
      {/* On home, the header links to the about page. On desktop it floats over
          the stage (which starts at the top of the page) so tall objects can
          run up behind it. */}
      <SiteHeader href="/about" overlay />

      {/* Project stage fills the rest of the page */}
      <main className="min-h-0 flex-1 px-6 md:px-12">
        <ProjectStage />
      </main>
    </div>
  );
}
