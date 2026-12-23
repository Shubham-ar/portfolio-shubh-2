import React from "react";
import { motion } from "framer-motion";
import { PhoneIcon, MapPinIcon, EnvelopeIcon } from "@heroicons/react/24/solid";
import { useForm, SubmitHandler } from "react-hook-form";
import { PageInfo } from "@/typings";
import { formatPhone } from "@/utils/format";

type Props = {
  pageInfo: PageInfo;
};

type Inputs = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const iconClass = "text-[#2C6975] h-6 w-6 shrink-0 motion-safe:animate-pulse";
const rowClass = "flex items-center gap-4 justify-center";

const ContactMe = ({ pageInfo }: Props) => {
  const { register, handleSubmit } = useForm<Inputs>();

  const onSubmit: SubmitHandler<Inputs> = ({ name, email, subject, message }) => {
    const body = `Hi, my name is ${name}.\n\n${message}\n\n(${email})`;
    window.location.href = `mailto:${pageInfo.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5 }}
      className="section max-w-7xl px-6 md:px-10"
    >
      <h3 className="sectionTitle">Contact</h3>

      <div className="flex-1 w-full max-w-md flex flex-col justify-center gap-6 pt-6">
        <h4 className="text-xl md:text-3xl font-semibold text-center">
          I have just what you need.{" "}
          <span className="decoration-[#2C6975]/50 underline whitespace-nowrap">
            Let&apos;s Talk.
          </span>
        </h4>

        <div className="space-y-2 text-lg md:text-xl">
          {pageInfo?.phoneNumber && (
            <a
              className={rowClass}
              href={`tel:${formatPhone(pageInfo.phoneNumber).replace(/[^+\d]/g, "")}`}
            >
              <PhoneIcon className={iconClass} />
              {formatPhone(pageInfo.phoneNumber)}
            </a>
          )}
          {pageInfo?.address && (
            <p className={rowClass}>
              <MapPinIcon className={iconClass} />
              {pageInfo.address}
            </p>
          )}
          {pageInfo?.email && (
            <a className={rowClass} href={`mailto:${pageInfo.email}`}>
              <EnvelopeIcon className={iconClass} />
              {pageInfo.email}
            </a>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
          <div className="flex flex-col md:flex-row gap-2">
            <input
              {...register("name")}
              required
              aria-label="Name"
              placeholder="Name"
              autoComplete="name"
              className="contactInput"
              type="text"
            />
            <input
              {...register("email")}
              required
              aria-label="Email"
              placeholder="Email"
              autoComplete="email"
              className="contactInput"
              type="email"
            />
          </div>
          <input
            {...register("subject")}
            required
            aria-label="Subject"
            placeholder="Subject"
            className="contactInput"
            type="text"
          />
          <textarea
            {...register("message")}
            required
            aria-label="Message"
            placeholder="Message"
            rows={3}
            className="contactInput resize-none"
          />
          <button
            type="submit"
            className="bg-[#2C6975] hover:bg-[#23545e] transition-colors py-4 px-10 rounded-md text-white font-bold text-lg"
          >
            Submit
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default ContactMe;
