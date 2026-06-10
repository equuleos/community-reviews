import StaticPage from './StaticPage';

export default function Terms() {
  return (
    <StaticPage title="Terms of Service">
      <p>Last updated: {new Date().getFullYear()}</p>
      <p>By using this platform, you agree to the following terms.</p>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">Community conduct</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Be respectful. Harassment, hate speech, and spam are not allowed.</li>
        <li>Keep content educational. Do not post specific medical dosing instructions or illegal-use guidance.</li>
        <li>Do not impersonate others or share others' private information.</li>
      </ul>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">Medical disclaimer</h2>
      <p>
        Content on this platform is provided by community members for informational purposes
        only and is not medical advice. Always consult a qualified medical professional before
        starting any medication, hormone-related product, injectable, oral compound, peptide,
        or weight-loss treatment.
      </p>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">Moderation</h2>
      <p>
        We may edit, hide, or remove content and suspend accounts that violate these terms.
        Continued use of the platform constitutes acceptance of any updates to these terms.
      </p>
    </StaticPage>
  );
}
