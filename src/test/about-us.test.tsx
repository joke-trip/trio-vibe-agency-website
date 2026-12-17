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
  it("tells the detective story in Arabic without personal names", async () => {
    const { container } = render(<AboutPage lang="ar" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "كل براند عنده قضية." }),
    ).toBeInTheDocument();
    expect(screen.getByText(/نشغل زي المحقق|نشتغل زي المحقق/)).toBeInTheDocument();
    expect(screen.getByText(/أنت تتخيل، وإحنا نصنع/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "التحليل أولًا. ثم التنفيذ." })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "فريق واحد، تخصصات بتكمل بعضها." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "بنشتغل مع علامات في مصر والسعودية والإمارات." }),
    ).toBeInTheDocument();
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

    expect(
      screen.getByRole("heading", { level: 1, name: "Every brand has a case." }),
    ).toBeInTheDocument();
    expect(screen.getByText(/you imagine, we create/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Meet Trio Vibe/ })).toHaveAttribute(
      "href",
      "/en/about",
    );
    for (const name of personalNames) expect(container.textContent).not.toContain(name);
  });
});
