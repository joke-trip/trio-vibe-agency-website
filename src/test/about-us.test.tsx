import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AboutPage, AboutTeaser } from "@/components/sections/about";

const personalNames = [
  "Momen Tarek",
  "Mahmoud Abdullah",
  "Abdelrahman Osman",
  "مومن طارق",
  "محمود عبدالله",
  "عبدالرحمن عثمان",
  "الثلاثي",
  "Meet the Trio",
];

describe("About us", () => {
  it("tells the Don story in Arabic without personal names", async () => {
    const { container } = render(<AboutPage lang="ar" />);

    expect(screen.getByRole("heading", { level: 1, name: "كل براند يستاهل مكان على الطاولة." })).toBeInTheDocument();
    expect(screen.getByText(/الكلمة عهد، والحضور نفوذ، والرقم حكم/)).toBeInTheDocument();
    expect(screen.getByText(/أنت تتخيل، وإحنا نصنع/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "نسمع. نحسم. نسيطر." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "رجال الدون: تخصصات تفرض الهيبة." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "نفوذنا يمتد في مصر والسعودية والإمارات." })).toBeInTheDocument();
    for (const name of personalNames) expect(container.textContent).not.toContain(name);

    fireEvent.click(screen.getByRole("tab", { name: /إعلان بيصرف، ومحدش بيكمل/ }));
    expect(await screen.findByText(/نراجع الاستهداف والعرض وصفحة الوصول/)).toBeInTheDocument();
  });

  it("mirrors the page and home teaser in English", () => {
    const { container } = render(
      <>
        <AboutPage lang="en" />
        <AboutTeaser lang="en" />
      </>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Every brand has a case." })).toBeInTheDocument();
    expect(screen.getByText(/you imagine, we create/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Meet Trio Vibe/ })).toHaveAttribute("href", "/en/about");
    for (const name of personalNames) expect(container.textContent).not.toContain(name);
  });
});
