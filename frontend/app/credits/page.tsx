import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MODEL_CREDITS } from "@/data/credits";

export const metadata: Metadata = { title: "Model credits" };

const linkStyle = "text-wine underline underline-offset-4";

export default function CreditsPage() {
  return (
    <>
      <Header />
      <main id="main" className="shell section-space max-w-4xl">
        <h1 className="heading-xl">Model credits</h1>
        <p className="mt-6 max-w-2xl text-lg">
          AURELIA is a fictional house. Its 3D pieces are adapted from work shared by the artists below under the{" "}
          <a className={linkStyle} href="https://creativecommons.org/licenses/by/4.0/">
            Creative Commons Attribution 4.0
          </a>{" "}
          licence. The artists do not endorse this project.
        </p>
        <ul className="mt-12 space-y-10">
          {MODEL_CREDITS.map((credit) => (
            <li key={credit.sourceUrl}>
              <h2 className="text-3xl">{credit.label}</h2>
              <p className="mt-3">
                Based on{" "}
                <a className={linkStyle} href={credit.sourceUrl}>
                  {credit.title}
                </a>{" "}
                by{" "}
                <a className={linkStyle} href={credit.creatorUrl}>
                  {credit.creator}
                </a>
                {credit.basedOn && (
                  <>
                    , itself adapted from{" "}
                    <a className={linkStyle} href={credit.basedOn.url}>
                      {credit.basedOn.title}
                    </a>{" "}
                    by {credit.basedOn.creator}
                  </>
                )}
                . {credit.changes}
              </p>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
