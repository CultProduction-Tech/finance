function entries(value = "") {
  return value.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
}

// Only a single mailbox may be passed to the mail provider.
export async function isEmailAllowed(email) {
  const address = email.trim().toLowerCase();
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+$/.test(address)) return false;

  const domain = address.split("@")[1];
  return entries(process.env.AUTH_ALLOWED_DOMAINS).includes(domain)
    || entries(process.env.FINANCE_EXTERNAL_EMAILS).includes(address);
}
