import { createLink } from "@tanstack/react-router";

import ContactEmail from "../contact-email";
import LegalPage, { LegalList, LegalSection } from "../legal-page";
import TextLink from "../text-link";

const RouterTextLink = createLink(TextLink);

export default function TermsOfUse() {
  return (
    <LegalPage
      title="Terms of use"
      lastUpdated="26 December 2026"
      introduction="These are the rules for using Board Game Library, on the web and in the mobile app. By creating an account, you agree to them."
    >
      <LegalSection title="Who we are">
        <p>
          Board Game Library is run by Tom Carter, an individual in the UK. You can email{" "}
          <ContactEmail />.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <LegalList
          items={[
            "You must be 18 or over.",
            "Use an email address that’s yours, and keep your password to yourself.",
            "Tell us if you think someone else has used your account.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Using the app fairly">
        <p>Please don’t:</p>
        <LegalList
          items={[
            "choose a username, or name a game or group, in a way that’s abusive, illegal or pretends to be someone else",
            "use the app to harass people",
            "try to get into other people’s accounts or data",
            "overload the app, or collect data from it automatically",
          ]}
        />
      </LegalSection>

      <LegalSection title="What you add">
        <p>
          What you add stays yours. You let us store it and show it to the groups you share it with,
          so the app can work. The <RouterTextLink to="/privacy">privacy policy</RouterTextLink>{" "}
          explains how we handle your data.
        </p>
      </LegalSection>

      <LegalSection title="Game information">
        <p>
          Some game details come from BoardGameGeek and may be wrong or out of date. Board Game
          Library isn’t run or endorsed by BoardGameGeek.
        </p>
      </LegalSection>

      <LegalSection title="The service">
        <p>
          Board Game Library is free. We try to keep it working, but we can’t promise it will always
          be available or free of mistakes, and we may change or remove features. If we ever close
          it, we’ll try to give you notice so you can save anything you need.
        </p>
      </LegalSection>

      <LegalSection title="Ending your account">
        <p>
          You can delete your account at any time in Settings on the website. We may suspend or
          delete an account that breaks these terms. Unless it’s serious or urgent, we’ll contact
          you first.
        </p>
      </LegalSection>

      <LegalSection title="Our responsibility to you">
        <p>
          We’re responsible for loss you suffer that’s a foreseeable result of us breaking these
          terms or not using reasonable care. We’re not responsible for loss that wasn’t
          foreseeable, or for business losses, as the app is for personal use.
        </p>
        <p>
          Nothing in these terms limits our responsibility where the law doesn’t allow it, such as
          for fraud, or for death or injury caused by our negligence. Your legal rights as a
          consumer aren’t affected.
        </p>
      </LegalSection>

      <LegalSection title="Changes and the law">
        <p>
          We may update these terms. If a change is important, we’ll tell you in the app or by email
          before it applies, and you can delete your account if you don’t agree.
        </p>
        <p>
          The law of England and Wales applies. If you live in Scotland or Northern Ireland, you can
          also bring a claim in the courts there.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
