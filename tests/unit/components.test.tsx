import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact/ContactForm";
import { EcosystemExplorer } from "@/components/ecosystem/EcosystemExplorer";
import { ExperienceTimeline } from "@/components/experience/ExperienceTimeline";
import { MotionToggle } from "@/components/layout/MotionToggle";
import { SiteNav } from "@/components/layout/SiteNav";
import { MotionPreferenceProvider } from "@/components/providers/motion-preference";
import { ProjectLinks } from "@/components/projects/ProjectParts";
import { Projects } from "@/components/sections/Projects";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";

const EMAIL = "jaseenajas596@gmail.com";

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Subject"), "A project idea");
  await user.type(screen.getByLabelText("Message"), "I would like to talk about a retrieval-augmented app.");
}

function mockFetch(status: number, body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

describe("SiteNav", () => {
  it("renders anchor links for every section", () => {
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const hrefs = within(nav).getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["#home", "#about", "#skills", "#experience", "#projects", "#contact"]);
  });

  it("opens the mobile menu as a modal dialog and closes it with Escape, restoring focus", async () => {
    const user = userEvent.setup();
    render(<SiteNav />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    const dialog = await screen.findByRole("dialog", { name: "Site menu" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByRole("link", { name: /Projects/ })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
  });
});

describe("MotionToggle", () => {
  it("pauses and resumes site-wide motion and reports its state", async () => {
    const user = userEvent.setup();
    render(
      <MotionPreferenceProvider>
        <MotionToggle />
      </MotionPreferenceProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Pause motion" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Play motion" })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.motion).toBe("paused");
    await user.click(screen.getByRole("button", { name: "Play motion" }));
    expect(document.documentElement.dataset.motion).toBe("running");
  });
});

describe("EcosystemExplorer", () => {
  /** A layer's header button, e.g. "01 Frontend" (peer buttons in other panels share the label, not the number). */
  const header = (label: string) => screen.getByRole("button", { name: new RegExp(`^\\d{2} ${label}$`) });
  const region = (label: string) => screen.getByRole("region", { name: new RegExp(`^\\d{2} ${label}$`) });

  it("starts with every layer collapsed and hides the details", () => {
    render(<EcosystemExplorer />);
    const headers = screen.getAllByRole("button", { expanded: false });
    expect(headers).toHaveLength(6);
    expect(screen.queryAllByRole("button", { expanded: true })).toHaveLength(0);
    // Details stay in the DOM for search engines but are inert (not focusable, not announced).
    for (const r of screen.getAllByRole("region")) expect(r).toHaveAttribute("inert");
  });

  it("opens one layer at a time and closes it again", async () => {
    const user = userEvent.setup();
    render(<EcosystemExplorer />);

    await user.click(header("Frontend"));
    expect(header("Frontend")).toHaveAttribute("aria-expanded", "true");
    expect(region("Frontend")).not.toHaveAttribute("inert");
    expect(region("Frontend")).toHaveTextContent("React Native");

    await user.click(header("Backend"));
    expect(header("Backend")).toHaveAttribute("aria-expanded", "true");
    expect(header("Frontend")).toHaveAttribute("aria-expanded", "false");
    expect(region("Frontend")).toHaveAttribute("inert");
    expect(region("Backend")).toHaveTextContent("Socket.IO");

    await user.click(header("Backend"));
    expect(screen.queryAllByRole("button", { expanded: true })).toHaveLength(0);
  });

  it("jumps to a connected layer from the connections list", async () => {
    const user = userEvent.setup();
    render(<EcosystemExplorer />);
    await user.click(header("Frontend"));
    await user.click(within(region("Frontend")).getByRole("button", { name: /AI & LLM/ }));
    const ai = header("AI & LLM");
    await waitFor(() => expect(ai).toHaveAttribute("aria-expanded", "true"));
    expect(ai).toHaveFocus();
    expect(region("AI & LLM")).toHaveTextContent("LangGraph");
    expect(region("Frontend")).toHaveAttribute("inert");
  });

  it("never renders proficiency meters", () => {
    render(<EcosystemExplorer />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  });
});

describe("ExperienceTimeline", () => {
  it("renders the three highlights with expandable CV details", async () => {
    const user = userEvent.setup();
    render(<ExperienceTimeline highlights={experience[0].highlights} />);
    expect(screen.getAllByRole("listitem").filter((li) => li.hasAttribute("data-timeline-item"))).toHaveLength(3);

    const toggles = screen.getAllByRole("button", { name: "Show Details" });
    expect(toggles).toHaveLength(3);
    await user.click(toggles[1]);
    expect(screen.getByRole("button", { name: "Hide Details" })).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByText(/standardizing deployment workflows/).closest("[role=region]")!;
    expect(region).not.toHaveAttribute("inert");
    await waitFor(() => expect(screen.getByText(/standardizing deployment workflows/)).toBeVisible());
  });
});

describe("ProjectLinks", () => {
  it("renders nothing while links are unverified", () => {
    const { container } = render(<ProjectLinks project={projects[0]} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("Projects", () => {
  it("shows three cards with headline info only", () => {
    render(<Projects />);
    for (const project of projects) {
      expect(screen.getByRole("heading", { level: 3, name: project.name })).toBeInTheDocument();
      expect(screen.getByText(project.tagline)).toBeInTheDocument();
    }
    // Details are not on the page until a card is opened.
    expect(screen.queryByText(projects[0].overview)).not.toBeInTheDocument();
    expect(screen.queryByText("Built a PDF ingestion and retrieval pipeline using LangChain.")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /View details/ })).toHaveLength(3);
  });

  it("opens a details dialog and closes it with Escape, returning focus to the card", async () => {
    const user = userEvent.setup();
    render(<Projects />);
    const trigger = screen.getByRole("button", { name: /View details about Contextify/ });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Contextify" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByText("Built a PDF ingestion and retrieval pipeline using LangChain.")).toBeInTheDocument();
    expect(within(dialog).getByText(projects[0].overview)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    // Closing returns focus to the card. (Unmounting after the exit morph needs real layout,
    // so it is covered by the Playwright test.)
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("keeps Salonee's scope visible on the card and in full inside its dialog", async () => {
    const user = userEvent.setup();
    render(<Projects />);
    expect(screen.getByText("My contributions within a larger platform")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /View details about Salonee/ }));
    const dialog = await screen.findByRole("dialog", { name: "Salonee" });
    expect(within(dialog).getByText(/Scope: my contributions only/)).toBeInTheDocument();
  });
});

describe("ContactForm", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows inline errors and focuses the first invalid field on an empty submit", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<ContactForm email={EMAIL} />);
    await user.click(screen.getByRole("button", { name: /Send Message/ }));

    expect(await screen.findByText(/Enter your name/)).toBeInTheDocument();
    expect(screen.getByText(/Enter a valid email address/)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows success only after the server confirms delivery", async () => {
    const user = userEvent.setup();
    const fetchSpy = mockFetch(200, { ok: true, id: "email_1" });
    render(<ContactForm email={EMAIL} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /Send Message/ }));

    expect(await screen.findByText("Message sent.")).toBeInTheDocument();
    const [, init] = fetchSpy.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toMatchObject({ name: "Ada Lovelace", email: "ada@example.com" });
  });

  it("explains when the email service is not configured instead of faking success", async () => {
    const user = userEvent.setup();
    mockFetch(503, { ok: false, code: "NOT_CONFIGURED", message: "The contact form isn’t connected to an email service yet, so your message was not sent." });
    render(<ContactForm email={EMAIL} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /Send Message/ }));

    expect(await screen.findByText(/isn’t connected to an email service/)).toBeInTheDocument();
    expect(screen.queryByText("Message sent.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: EMAIL })).toHaveAttribute("href", `mailto:${EMAIL}`);
  });

  it("maps server-side field errors back onto the fields", async () => {
    const user = userEvent.setup();
    mockFetch(422, { ok: false, code: "VALIDATION_FAILED", message: "Some fields need attention.", fieldErrors: { subject: ["Server says no."] } });
    render(<ContactForm email={EMAIL} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /Send Message/ }));
    expect(await screen.findByText("Server says no.")).toBeInTheDocument();
  });

  it("reports network failures", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    render(<ContactForm email={EMAIL} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /Send Message/ }));
    expect(await screen.findByText(/network request failed/)).toBeInTheDocument();
  });
});
