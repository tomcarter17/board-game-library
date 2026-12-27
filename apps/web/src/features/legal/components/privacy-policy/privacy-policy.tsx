import { Link, Text } from "@chakra-ui/react";

import ContactEmail from "../contact-email";
import LegalPage, { LegalList, LegalSection } from "../legal-page";

// Keep this true: when the app collects something new, keeps it longer or sends it to another
// company, change it here and update the date
export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy policy"
      lastUpdated="27 December 2026"
      introduction="This explains what Board Game Library knows about you, why, and what you can do about it. We only collect what the app needs to work. We don’t show ads, sell your data or track you around the web."
    >
      <LegalSection title="Who we are">
        <Text>
          Board Game Library is run by Tom Carter, an individual in the UK, who is responsible for
          your data (the “data controller”). For any question or request about it, email{" "}
          <ContactEmail />.
        </Text>
      </LegalSection>

      <LegalSection title="What we collect, and why">
        <LegalList
          items={[
            <>
              <strong>Your account:</strong> your name, email address, username and password, so you
              can sign in. We store a scrambled version of your password (a hash), never the
              password itself.
            </>,
            <>
              <strong>What you add:</strong> your games, how often you’ve played them, your groups,
              the games you share with them and the invites you create or use.
            </>,
            <>
              <strong>Sign-in records:</strong> when you signed in, your IP address, and your
              browser or device type.
            </>,
            <>
              <strong>Technical records:</strong> our hosting company logs requests to the site,
              including IP addresses. We also briefly count sign-in and sign-up attempts from each
              IP address, to stop people guessing passwords.
            </>,
          ]}
        />
        <Text>
          We need your account details and what you add to provide the app you signed up for. The
          legal basis is our contract with you, and without them we can’t give you an account. We
          use sign-in and technical records to keep the app secure and fix problems, which is our
          legitimate interest.
        </Text>
        <Text>
          You give us all of this yourself, or your browser or phone sends it when you use the app.
          We don’t use it to make automated decisions about you.
        </Text>
      </LegalSection>

      <LegalSection title="What other people can see">
        <LegalList
          items={[
            "Members of your groups see your username, your role, when you joined, and the games you share with the group.",
            "Anyone signed in who has your invite link sees your username, the group’s name and how many members it has.",
            "Other people never see your name or email address. They can find out that a username is taken when they try to choose it.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Who else handles your data">
        <Text>Two companies store and process data for us, under our instructions:</Text>
        <LegalList
          items={[
            <>
              <strong>Vercel</strong> hosts the site. Our code runs in London, but pages reach you
              through Vercel’s worldwide network.
            </>,
            <>
              <strong>Neon</strong>, part of Databricks, hosts the database, in London.
            </>,
          ]}
        />
        <Text>
          Both are US companies, so some data may be handled outside the UK. Their terms with us
          include the UK’s International Data Transfer Addendum, which requires them to protect it.
        </Text>
        <Text>
          When you search for a game, our server sends the words you typed to BoardGameGeek. It
          doesn’t send anything that says who you are. We may also share data if the law requires
          it.
        </Text>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <LegalList
          items={[
            "Your account and what you add: until you delete them or your account.",
            "Sign-in records: until you sign out or delete your account. If you don’t use the app for 7 days you’re signed out, and the record of that sign-in is deleted the next time anyone signs in or signs up.",
            "Hosting logs and database backups: up to 30 days, so deleted data can stay in a backup for that long.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Deleting your account">
        <Text>
          Go to Settings on the website and choose “Delete account”. This permanently deletes your
          account, username, games, group memberships and sign-in records. Groups where you’re the
          only member are deleted too. If you own a group with other members, make one of them the
          owner first. If you can’t sign in, email us and we’ll delete it for you.
        </Text>
      </LegalSection>

      <LegalSection title="Cookies">
        <Text>
          We use one cookie, which keeps you signed in. The app can’t work without it, so there’s no
          cookie banner. The mobile app keeps the same information in your phone’s secure storage.
        </Text>
      </LegalSection>

      <LegalSection title="Your rights">
        <Text>Under UK data protection law, you can ask us to:</Text>
        <LegalList
          items={[
            "give you a copy of your data, including in a format you can take elsewhere",
            "correct anything that’s wrong",
            "delete your data",
            "limit how we use it, or stop using it where we rely on legitimate interests",
          ]}
        />
        <Text>
          Email <ContactEmail /> and we’ll reply within one month. It’s free.
        </Text>
        <Text>
          If you’re unhappy with how we’ve handled your data, please tell us first. We’ll
          acknowledge your complaint within 30 days. You can also complain to the Information
          Commissioner’s Office at{" "}
          <Link
            href="https://ico.org.uk/make-a-complaint/"
            colorPalette="brand"
            variant="underline"
          >
            ico.org.uk/make-a-complaint
          </Link>
          .
        </Text>
      </LegalSection>

      <LegalSection title="Children">
        <Text>
          Board Game Library is for people aged 18 and over. If you think a child has signed up,
          email us and we’ll delete the account.
        </Text>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <Text>
          We’ll update this page and its date when something changes. If the change is important,
          we’ll tell you in the app or by email before it happens.
        </Text>
      </LegalSection>
    </LegalPage>
  );
}
