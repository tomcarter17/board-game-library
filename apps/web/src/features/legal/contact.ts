// Where people send questions and requests about their data, shown on the privacy and terms pages.
// Must be set before the site is public: infra/vercel.tf refuses to turn off the Vercel login while
// it's null
export const CONTACT_EMAIL: string | null = null;
