import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { PageInfo, Social } from "@/typings";
import { formatPhone } from "@/utils/format";
import Section from "./Section";

type Props = {
  pageInfo: PageInfo;
  socials: Social[];
};

type Inputs = {
  name: string;
  subject: string;
  message: string;
};

const ContactMe = ({ pageInfo, socials }: Props) => {
  const { register, handleSubmit } = useForm<Inputs>();
  const [copied, setCopied] = useState<"yes" | "failed">();
  const phone = formatPhone(pageInfo.phoneNumber ?? "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageInfo.email);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(undefined), 2500);
  };

  const onSubmit: SubmitHandler<Inputs> = ({ name, subject, message }) => {
    const body = `Hi, my name is ${name}.\n\n${message}`;
    window.location.href = `mailto:${pageInfo.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <Section id="contact" number="05" title="Contact">
      <p className="text-2xl md:text-4xl font-bold leading-tight">
        I have just what you need. Let&apos;s talk.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${pageInfo.email}`}
          className="link text-lg md:text-2xl font-semibold break-all"
        >
          {pageInfo.email}
        </a>
        <button type="button" onClick={copy} className="button-line !py-1.5">
          <span aria-live="polite">
            {copied === "yes"
              ? "Copied"
              : copied === "failed"
                ? "Couldn't copy"
                : "Copy"}
          </span>
        </button>
      </div>

      <dl className="mt-6 grid sm:grid-cols-3 border border-ink divide-y sm:divide-y-0 sm:divide-x divide-ink">
        <div className="px-3 py-2">
          <dt className="label">Phone</dt>
          <dd className="font-semibold">
            <a className="link" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
              {phone}
            </a>
          </dd>
        </div>
        <div className="px-3 py-2">
          <dt className="label">Location</dt>
          <dd className="font-semibold">{pageInfo.address}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="label">Elsewhere</dt>
          <dd className="font-semibold flex flex-wrap gap-x-4">
            {socials.map((s) => (
              <a
                key={s._id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                {s.title}
              </a>
            ))}
          </dd>
        </div>
      </dl>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-12 grid sm:grid-cols-2 gap-5"
      >
        <label className="field">
          Your name
          <input {...register("name")} required autoComplete="name" />
        </label>
        <label className="field">
          Subject
          <input {...register("subject")} required />
        </label>
        <label className="field sm:col-span-2">
          Message
          <textarea {...register("message")} required rows={4} />
        </label>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
          <button type="submit" className="button-solid">
            Open in email app
          </button>
          <p className="text-sm text-ink/70">
            This fills in an email for you to send.
          </p>
        </div>
      </form>
    </Section>
  );
};

export default ContactMe;
