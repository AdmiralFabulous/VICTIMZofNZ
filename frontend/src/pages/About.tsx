export default function About() {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            About VICTIMZofNZ
          </h1>
          <p className="mt-4 text-xl text-gray-600">
            A platform for transparency and accountability
          </p>
        </div>

        <div className="mt-16 prose prose-lg max-w-none">
          {/* Mission */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-700">
              VICTIMZofNZ exists to give voice to victims of systemic abuse by New Zealand government
              agencies. Through technology and transparency, we enable victims to document their
              experiences, identify patterns of abuse, and hold perpetrators accountable.
            </p>
          </section>

          {/* How It Works */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <div className="space-y-4 text-gray-700">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">1. Secure Authentication</h3>
                <p>
                  Sign in securely using Firebase OAuth. Your account is protected and your data is encrypted.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">2. Email Analysis</h3>
                <p>
                  Connect your Gmail account to analyze correspondence with government agencies. Our AI
                  uses BERT (Bidirectional Encoder Representations from Transformers) to identify:
                </p>
                <ul className="list-disc list-inside ml-4">
                  <li>Government departments involved</li>
                  <li>Individual agents and officers</li>
                  <li>Patterns of systemic abuse</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">3. Share Your Story</h3>
                <p>
                  Document your experience publicly or anonymously. Name the departments and
                  individuals responsible. Your story becomes part of a public record.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">4. Directory & Accountability</h3>
                <p>
                  Browse our searchable directory of government departments and agents documented in
                  abuse stories. See patterns across multiple victims. Create collective accountability.
                </p>
              </div>
            </div>
          </section>

          {/* Privacy & Security */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Privacy & Security</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>All data is encrypted and stored securely in Firebase</li>
              <li>Gmail access requires explicit OAuth consent</li>
              <li>You control what information is shared publicly</li>
              <li>Post anonymously if you choose</li>
              <li>Delete your account and data at any time</li>
            </ul>
          </section>

          {/* Legal Notice */}
          <section className="mb-12 bg-yellow-50 border-l-4 border-yellow-400 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Legal Notice</h2>
            <div className="space-y-2 text-gray-700">
              <p>
                <strong>Protected Speech:</strong> This platform facilitates protected speech and
                whistleblowing. Sharing truthful accounts of government abuse is a fundamental right.
              </p>
              <p>
                <strong>User Responsibility:</strong> Users are responsible for the accuracy of their
                submissions. Stories should be based on personal experiences and truthful accounts.
              </p>
              <p>
                <strong>No Verification:</strong> This platform does not independently verify claims.
                It provides a space for victims to share their experiences.
              </p>
              <p>
                <strong>Public Interest:</strong> The information shared on this platform serves the
                public interest by documenting patterns of systemic abuse and promoting accountability
                in government institutions.
              </p>
            </div>
          </section>

          {/* Content Guidelines */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Content Guidelines</h2>
            <p className="text-gray-700 mb-4">
              To maintain the integrity and purpose of this platform:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Share truthful accounts based on your personal experience</li>
              <li>Focus on documenting systemic abuse by government agencies</li>
              <li>Be specific about departments, agents, and incidents</li>
              <li>Include relevant dates and context where possible</li>
              <li>Respect the privacy of other victims</li>
              <li>Do not post content unrelated to government abuse</li>
            </ul>
          </section>

          {/* Technology */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Technology</h2>
            <p className="text-gray-700 mb-4">
              VICTIMZofNZ is built with modern, open-source technology:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li><strong>Frontend:</strong> React, TypeScript, Tailwind CSS</li>
              <li><strong>Backend:</strong> Node.js, Express, TypeScript</li>
              <li><strong>Database:</strong> Firebase Firestore</li>
              <li><strong>Authentication:</strong> Firebase Auth with Google OAuth</li>
              <li><strong>Email Integration:</strong> Gmail API</li>
              <li><strong>AI/NLP:</strong> BERT (Transformers.js) for entity recognition</li>
            </ul>
          </section>

          {/* Contact */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get Involved</h2>
            <p className="text-gray-700">
              This is a community-driven platform. If you have experienced systemic abuse by New
              Zealand government agencies, your story matters. Share it. Support others. Create
              accountability together.
            </p>
          </section>

          {/* Acknowledgment */}
          <section className="bg-primary-50 border-l-4 border-primary-400 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Acknowledgment of Harm
            </h2>
            <p className="text-gray-700">
              We acknowledge the real and lasting harm caused by systemic abuse. We recognize the
              courage it takes to speak out. We stand with all victims seeking justice and
              accountability from New Zealand government institutions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
