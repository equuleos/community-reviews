import StaticPage from './StaticPage';

export default function Privacy() {
  return (
    <StaticPage title="Privacy Policy">
      <p>Last updated: {new Date().getFullYear()}</p>
      <p>
        This policy explains what information we collect and how we use it. By using the
        platform you agree to the practices described here.
      </p>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">Information we collect</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Account information you provide (email, username, profile details)</li>
        <li>Content you create (posts, comments, reviews, communities)</li>
        <li>Basic technical data needed to operate the service securely</li>
      </ul>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">How we use it</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>To provide and maintain your account and the forum</li>
        <li>To moderate content and keep the community safe</li>
        <li>To improve the platform experience</li>
      </ul>
      <p>
        We do not sell your personal information. You may request deletion of your account
        and associated data at any time by contacting us.
      </p>
    </StaticPage>
  );
}
