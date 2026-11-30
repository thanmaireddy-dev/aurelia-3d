import { PRODUCTS } from "@/data/products";
import { ENQUIRY_TYPES } from "@/data/site";

const labelStyle = "block text-sm font-semibold";

/** Phase 2 layout. Submission stays disabled until the SMTP endpoint exists (Phase 5). */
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
        <form className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
          <label className={labelStyle}>
            Full name
            <input className="field font-normal" name="name" autoComplete="name" required />
          </label>
          <label className={labelStyle}>
            Email address
            <input className="field font-normal" type="email" name="email" autoComplete="email" required />
          </label>
          <label className={labelStyle}>
            Enquiry type
            <select className="field font-normal" name="enquiryType" required defaultValue="">
              <option value="" disabled>
                Choose one
              </option>
              {ENQUIRY_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className={labelStyle}>
            Jewellery piece (optional)
            <select className="field font-normal" name="productId" defaultValue="">
              <option value="">No particular piece</option>
              {PRODUCTS.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </label>
          <label className={`${labelStyle} sm:col-span-2`}>
            Message
            <textarea className="field resize-y font-normal" name="message" rows={5} required />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled
              aria-describedby="contact-status"
              className="min-h-13 bg-wine px-10 font-semibold text-ivory transition-colors hover:bg-burgundy disabled:cursor-not-allowed disabled:opacity-60"
            >
              Send enquiry
            </button>
            <p id="contact-status" className="mt-4 text-sm">
              Enquiries open soon.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
