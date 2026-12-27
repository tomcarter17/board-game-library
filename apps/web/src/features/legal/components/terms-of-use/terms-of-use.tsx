import { Link, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";

import ContactEmail from "../contact-email";
import LegalPage, { LegalList, LegalSection } from "../legal-page";

export default function TermsOfUse() {
  return (
    <LegalPage
      title="Terms of use"
      lastUpdated="26 December 2026"
      introduction="These are the rules for using Board Game Library, on the web and in the mobile app. By creating an account, you agree to them."
    >
      <LegalSection title="Who we are">
        <Text>
          Board Game Library is run by Tom Carter, an individual in the UK. You can email{" "}
          <ContactEmail />.
        </Text>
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
        <Text>Please don’t:</Text>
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
        <Text>
          What you add stays yours. You let us store it and show it to the groups you share it with,
          so the app can work. The <PrivacyLink /> explains how we handle your data.
        </Text>
      </LegalSection>

      <LegalSection title="Game information">
        <Text>
          Some game details come from BoardGameGeek and may be wrong or out of date. Board Game
          Library isn’t run or endorsed by BoardGameGeek.
        </Text>
      </LegalSection>

      <LegalSection title="The service">
        <Text>
          Board Game Library is free. We try to keep it working, but we can’t promise it will always
          be available or free of mistakes, and we may change or remove features. If we ever close
          it, we’ll try to give you notice so you can save anything you need.
        </Text>
      </LegalSection>

      <LegalSection title="Ending your account">
        <Text>
          You can delete your account at any time in Settings on the website. We may suspend or
          delete an account that breaks these terms. Unless it’s serious or urgent, we’ll contact
          you first.
        </Text>
      </LegalSection>

      <LegalSection title="Our responsibility to you">
        <Text>
          We’re responsible for loss you suffer that’s a foreseeable result of us breaking these
          terms or not using reasonable care. We’re not responsible for loss that wasn’t
          foreseeable, or for business losses, as the app is for personal use.
        </Text>
        <Text>
          Nothing in these terms limits our responsibility where the law doesn’t allow it, such as
          for fraud, or for death or injury caused by our negligence. Your legal rights as a
          consumer aren’t affected.
        </Text>
      </LegalSection>

      <LegalSection title="Changes and the law">
        <Text>
          We may update these terms. If a change is important, we’ll tell you in the app or by email
          before it applies, and you can delete your account if you don’t agree.
        </Text>
        <Text>
          The law of England and Wales applies. If you live in Scotland or Northern Ireland, you can
          also bring a claim in the courts there.
        </Text>
      </LegalSection>
    </LegalPage>
  );
}

function PrivacyLink() {
  return (
    <Link asChild colorPalette="brand" variant="underline">
      <RouterLink to="/privacy">privacy policy</RouterLink>
    </Link>
  );
}
