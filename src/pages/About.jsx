import StaticPage from './StaticPage';

export default function About() {
  return (
    <StaticPage title="About">
      <p>
        We are a community-driven forum for people pursuing their fitness, weight-loss,
        recovery, men's health, and performance goals. Members share experiences, ask
        questions, write honest reviews, and learn from one another in a supportive space.
      </p>
      <p>
        Our focus is <strong>education and harm reduction</strong>. We are not a medical
        provider and we do not sell products or provide treatment. Always speak with a
        qualified medical professional before starting any medication, hormone-related
        product, injectable, oral compound, peptide, or weight-loss treatment.
      </p>
      <h2 className="font-heading font-semibold text-xl text-foreground mt-6">What you can do here</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Browse and join topic-based communities</li>
        <li>Start discussions and ask questions</li>
        <li>Read and write experience-based reviews</li>
        <li>Discover trending posts and helpful resources</li>
      </ul>
    </StaticPage>
  );
}
