import nodemailer from "nodemailer";

interface SerialEmail {
  to: string;
  product: string;
  serial: string;
}

/**
 * Emails the serial number to the customer. Returns false instead of throwing,
 * because the order is already saved by the time this runs.
 */
export async function sendSerialEmail({
  to,
  product,
  serial,
}: SerialEmail): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } =
    process.env;

  // The customer's name is left out: anyone can submit this form with any
  // address, so the email must not carry text of the sender's choosing.
  const subject = `Your ${product} serial number`;
  const text = [
    `Thank you for buying ${product}.`,
    "",
    `Your serial number: ${serial}`,
    "",
    "Please keep this email for your records.",
  ].join("\n");

  const from = MAIL_FROM || SMTP_USER;

  if (!SMTP_HOST || !from) {
    console.warn("Email is not configured, see .env.example. Nothing was sent.");
    if (process.env.NODE_ENV === "development") {
      console.info(`To: ${to}\nSubject: ${subject}\n\n${text}`);
    }
    return false;
  }

  const port = Number(SMTP_PORT) || 587;

  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      // Port 465 starts encrypted; other ports upgrade with STARTTLS.
      secure: port === 465,
      // Never send a password over an unencrypted connection.
      requireTLS: Boolean(SMTP_USER),
      auth: SMTP_USER
        ? { user: SMTP_USER, pass: SMTP_PASSWORD ?? "" }
        : undefined,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });

    await transport.sendMail({
      from,
      // The object form stops the address being read as a list of recipients.
      to: { name: "", address: to },
      subject,
      text,
    });
    return true;
  } catch (error) {
    console.error(
      "Could not email the serial number:",
      error instanceof Error ? error.message : error,
    );
    return false;
  }
}
