import { ContactForm } from "@/components/contact/contact-form";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section-space">
      <div className="shell grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="heading-xl">
            Tell us what you have in mind
          </h2>
          <p className="mt-6 max-w-md text-lg">
            A question about a piece, a change of stone, or something that does not exist yet. Write to the atelier and
            we will take it from there.
          </p>
        </div>
        <div className="relative lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
